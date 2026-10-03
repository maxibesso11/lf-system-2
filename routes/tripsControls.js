import cookieSession from "./cookies.js";

const tripsControls = {};

tripsControls.main = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        const access_level = cookieSession.getCookieAccess(req)
        const username = req.cookies.user
        // Los operadores logisticos (nivel 1) solo ven sus propios viajes
        var query = "SELECT commission_trips.*, DATE_FORMAT(commission_trips.created_at,'%d/%m/%Y %H:%i') AS created_at_str, truckdrivers.full_name FROM commission_trips LEFT JOIN truckdrivers ON commission_trips.truck_driver_id = truckdrivers.truck_driver_id"
        var params = []
        if(access_level<2){
            query += " WHERE commission_trips.user_name = ?"
            params.push(username)
        }
        query += " ORDER BY commission_trips.created_at DESC"
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query(query,params,(err,rows)=>{
                    if(!err){
                        conn.query("SELECT truck_driver_id, full_name FROM truckdrivers ORDER BY full_name",(err,drivers)=>{
                            if(!err){
                                res.render("trips",{data:rows,drivers:drivers,access_level:access_level,username:username,error:req.query.error})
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

tripsControls.settle = (req,res) => {
    // Solo el administrador puede liquidar
    if(cookieSession.verifyCookie(req,3)){
        const settled = req.body.settled == "on" ? 1 : 0
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("UPDATE commission_trips SET settled = ? WHERE trip_id = ?",[settled,req.params.id],(err,rows)=>{
                    if(!err){
                        res.redirect("/trips")
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/trips") }
}

tripsControls.delete = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        // El administrador elimina cualquier viaje; el resto solo los propios sin liquidar
        var query = "DELETE FROM commission_trips WHERE trip_id = ?"
        var params = [req.params.id]
        if(!cookieSession.verifyCookie(req,3)){
            query += " AND user_name = ? AND settled = 0"
            params.push(req.cookies.user)
        }
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query(query,params,(err,rows)=>{
                    if(!err){
                        res.redirect("/trips")
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

export default tripsControls;
