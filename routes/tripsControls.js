import cookieSession from "./cookies.js";

const tripsControls = {};

// Valores de commission_trips.settled
const UNSETTLED = 0;
const SETTLED = 1;
const REJECTED = 2;

const PAGE_SIZE = 100;

// Vuelve a la misma pagina y busqueda desde donde se hizo la accion
const backTo = (req) => {
    try {
        const url = new URL(req.get("Referer"))
        if(url.pathname=="/trips"){
            url.searchParams.delete("error")
            const query = url.searchParams.toString()
            return "/trips" + (query ? "?" + query : "")
        }
    } catch(err) {}
    return "/trips"
}

tripsControls.main = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        const access_level = cookieSession.getCookieAccess(req)
        const username = req.cookies.user
        const search = String(req.query.search || "").trim()
        const page = Math.max(parseInt(req.query.page) || 0, 0)
        var where = []
        var params = []
        // Los operadores logisticos (nivel 1) solo ven sus propios viajes
        if(access_level<2){
            where.push("commission_trips.user_name = ?")
            params.push(username)
        }
        if(search!=""){
            where.push("commission_trips.ctg LIKE ?")
            params.push("%" + search.replace(/[\\%_]/g,"\\$&") + "%")
        }
        const whereStr = where.length ? " WHERE " + where.join(" AND ") : ""
        const query = "SELECT commission_trips.*, DATE_FORMAT(commission_trips.created_at,'%d/%m/%Y %H:%i') AS created_at_str, truckdrivers.full_name FROM commission_trips LEFT JOIN truckdrivers ON commission_trips.truck_driver_id = truckdrivers.truck_driver_id" + whereStr + " ORDER BY commission_trips.created_at DESC, commission_trips.trip_id DESC LIMIT ? OFFSET ?"
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query(query,params.concat([PAGE_SIZE,page*PAGE_SIZE]),(err,rows)=>{
                    if(!err){
                        conn.query("SELECT COUNT(trip_id) AS tripCount FROM commission_trips" + whereStr,params,(err,count)=>{
                            if(!err){
                                conn.query("SELECT truck_driver_id, full_name FROM truckdrivers ORDER BY full_name",(err,drivers)=>{
                                    if(!err){
                                        res.render("trips",{data:rows,drivers:drivers,access_level:access_level,username:username,error:req.query.error,
                                            search:search,page:page,rows_length:Math.ceil(count[0].tripCount/PAGE_SIZE)})
                                    } else { res.render("err",{err:err}) }
                                })
                            } else { res.render("err",{err:err}) }
                        })
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

tripsControls.save = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        // Usuario y fecha se cargan automaticamente, nunca desde el formulario
        const data = {
            ctg:String(req.body.ctg || "").trim().toUpperCase(),
            truck_driver_id:req.body.truck_driver_id,
            user_name:req.cookies.user
        }
        if(data.ctg=="" || !data.truck_driver_id){
            return res.redirect("/trips?error=empty")
        }
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("INSERT INTO commission_trips SET ?",[data],(err,rows)=>{
                    if(!err){
                        res.redirect("/trips")
                    } else if(err.code=="ER_DUP_ENTRY"){
                        res.redirect("/trips?error=duplicated")
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

// Cambia el estado de un viaje solo si esta en uno de los estados permitidos
const changeStatus = (req,res,newStatus,fromStatus) => {
    // Solo el administrador puede liquidar o rechazar
    if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("UPDATE commission_trips SET settled = ? WHERE trip_id = ? AND settled IN (?)",[newStatus,req.params.id,fromStatus],(err,rows)=>{
                    if(!err){
                        res.redirect(backTo(req))
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/trips") }
}

tripsControls.settle = (req,res) => {
    const settled = req.body.settled == "on" ? SETTLED : UNSETTLED
    changeStatus(req,res,settled,[UNSETTLED,SETTLED])
}

tripsControls.reject = (req,res) => {
    changeStatus(req,res,REJECTED,[UNSETTLED])
}

tripsControls.unreject = (req,res) => {
    changeStatus(req,res,UNSETTLED,[REJECTED])
}

tripsControls.delete = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        // El administrador elimina cualquier viaje; el resto solo los propios sin liquidar ni rechazar
        var query = "DELETE FROM commission_trips WHERE trip_id = ?"
        var params = [req.params.id]
        if(!cookieSession.verifyCookie(req,3)){
            query += " AND user_name = ? AND settled = ?"
            params.push(req.cookies.user, UNSETTLED)
        }
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query(query,params,(err,rows)=>{
                    if(!err){
                        res.redirect(backTo(req))
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

export default tripsControls;
