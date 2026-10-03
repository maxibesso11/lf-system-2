import cookieSession from "./cookies.js";

const tripsControls = {};

// Valores de commission_trips.settled
const UNSETTLED = 0;
const SETTLED = 1;
const REJECTED = 2;

const PAGE_SIZE = 100;

// Valores de commission_trips.commission_type
const PERCENTAGE = 0;
const FIXED = 1;

// Monto de la comision de un viaje, redondeado a centavos:
// porcentaje -> tarifa x toneladas x porcentaje / 100; fija -> monto fijo pactado por viaje
const AMOUNT_SQL = "ROUND(CASE WHEN commission_type = " + FIXED + " THEN commission_value ELSE rate * tons * commission_value / 100 END, 2)";

// Los operadores logisticos solo pueden operar sobre sus propios viajes
const canSeeOperator = (req,user_name) => cookieSession.verifyCookie(req,2) || user_name==req.cookies.user

// Numero >= 0 desde el formulario, o null si no es valido
const toNumber = (value) => {
    const number = Number(String(value || "").trim().replace(",","."))
    return String(value || "").trim()!="" && isFinite(number) && number>=0 ? number : null
}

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
        const operator = access_level>=2 ? String(req.query.operator || "") : ""
        const status = String(req.query.status || "")
        var where = []
        var params = []
        // Los operadores logisticos (nivel 1) solo ven sus propios viajes
        if(access_level<2){
            where.push("commission_trips.user_name = ?")
            params.push(username)
        } else if(operator!=""){
            where.push("commission_trips.user_name = ?")
            params.push(operator)
        }
        if(search!=""){
            where.push("commission_trips.ctg LIKE ?")
            params.push("%" + search.replace(/[\\%_]/g,"\\$&") + "%")
        }
        if([String(UNSETTLED),String(SETTLED),String(REJECTED)].includes(status)){
            where.push("commission_trips.settled = ?")
            params.push(Number(status))
        }
        const whereStr = where.length ? " WHERE " + where.join(" AND ") : ""
        // Saldo de comisiones sin liquidar por operador (ver AMOUNT_SQL).
        // Respeta la visibilidad (y el filtro de operador), pero no la busqueda ni el filtro de estado.
        // Cada comision se redondea a centavos antes de sumar, para coincidir con el detalle en PDF.
        // max_id fija los viajes incluidos, asi "liquidar todos" y el PDF no toman viajes cargados despues.
        var balanceQuery = "SELECT user_name, COUNT(trip_id) AS trips, SUM(" + AMOUNT_SQL + ") AS balance, MAX(trip_id) AS max_id FROM commission_trips WHERE settled = ?"
        var balanceParams = [UNSETTLED]
        const balanceUser = access_level<2 ? username : operator
        if(balanceUser!=""){
            balanceQuery += " AND user_name = ?"
            balanceParams.push(balanceUser)
        }
        balanceQuery += " GROUP BY user_name ORDER BY user_name"
        const query = "SELECT commission_trips.*, DATE_FORMAT(commission_trips.created_at,'%d/%m/%Y %H:%i') AS created_at_str, truckdrivers.full_name FROM commission_trips LEFT JOIN truckdrivers ON commission_trips.truck_driver_id = truckdrivers.truck_driver_id" + whereStr + " ORDER BY commission_trips.created_at DESC, commission_trips.trip_id DESC LIMIT ? OFFSET ?"
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query(query,params.concat([PAGE_SIZE,page*PAGE_SIZE]),(err,rows)=>{
                    if(!err){
                        conn.query("SELECT COUNT(trip_id) AS tripCount FROM commission_trips" + whereStr,params,(err,count)=>{
                            if(!err){
                                conn.query("SELECT truck_driver_id, full_name FROM truckdrivers ORDER BY full_name",(err,drivers)=>{
                                    if(!err){
                                        conn.query("SELECT DISTINCT user_name FROM commission_trips ORDER BY user_name",(err,operators)=>{
                                            if(!err){
                                                conn.query(balanceQuery,balanceParams,(err,balances)=>{
                                                    if(!err){
                                                        res.render("trips",{data:rows,drivers:drivers,access_level:access_level,username:username,error:req.query.error,
                                                            search:search,operator:operator,status:status,operators:operators,balances:balances,
                                                            page:page,rows_length:Math.ceil(count[0].tripCount/PAGE_SIZE)})
                                                    } else { res.render("err",{err:err}) }
                                                })
                                            } else { res.render("err",{err:err}) }
                                        })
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
        const ctg = String(req.body.ctg || "").trim().toUpperCase()
        const truck_driver_id = req.body.truck_driver_id
        const rate = toNumber(req.body.rate)
        const tons = toNumber(req.body.tons)
        const commission_type = req.body.commission_type == String(FIXED) ? FIXED : PERCENTAGE
        const commission_value = toNumber(req.body.commission_value)
        if(ctg=="" || !truck_driver_id || rate==null || tons==null || commission_value==null || (commission_type==PERCENTAGE && commission_value>100)){
            return res.redirect("/trips?error=empty")
        }
        req.getConnection((err,conn)=>{
            if(!err){
                // La empresa se COPIA desde el chofer al momento de la carga (no es una relacion)
                conn.query("INSERT INTO commission_trips (ctg, truck_driver_id, rate, tons, commission_type, commission_value, company_name, user_name) SELECT ?, truck_driver_id, ?, ?, ?, ?, company_name, ? FROM truckdrivers WHERE truck_driver_id = ?",
                    [ctg,rate,tons,commission_type,commission_value,req.cookies.user,truck_driver_id],(err,rows)=>{
                    if(!err){
                        res.redirect(rows.affectedRows ? "/trips" : "/trips?error=empty")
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

// Liquida todos los viajes sin liquidar de un operador (solo administrador)
tripsControls.settleAll = (req,res) => {
    if(cookieSession.verifyCookie(req,3)){
        const max_id = parseInt(req.body.max_id)
        if(!max_id){
            return res.redirect(backTo(req))
        }
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("UPDATE commission_trips SET settled = ? WHERE user_name = ? AND settled = ? AND trip_id <= ?",[SETTLED,req.params.user,UNSETTLED,max_id],(err,rows)=>{
                    if(!err){
                        res.redirect(backTo(req))
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/trips") }
}

// Detalle de comisiones sin liquidar de un operador, para generar el PDF
tripsControls.pending = (req,res) => {
    if(cookieSession.verifyCookie(req,1) && canSeeOperator(req,req.params.user)){
        var query = "SELECT commission_trips.ctg, commission_trips.company_name, commission_trips.rate, commission_trips.tons, commission_trips.commission_type, commission_trips.commission_value, " + AMOUNT_SQL + " AS amount, DATE_FORMAT(commission_trips.created_at,'%d/%m/%Y %H:%i') AS created_at_str, truckdrivers.full_name FROM commission_trips LEFT JOIN truckdrivers ON commission_trips.truck_driver_id = truckdrivers.truck_driver_id WHERE commission_trips.user_name = ? AND commission_trips.settled = ?"
        var params = [req.params.user,UNSETTLED]
        const max_id = parseInt(req.query.max_id)
        if(max_id){
            query += " AND commission_trips.trip_id <= ?"
            params.push(max_id)
        }
        query += " ORDER BY commission_trips.created_at, commission_trips.trip_id"
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query(query,params,(err,rows)=>{
                    if(!err){
                        res.json(rows)
                    } else { res.status(500).json({error:"No se pudo obtener el detalle"}) }
                })
            } else { res.status(500).json({error:"No se pudo obtener el detalle"}) }
        })
    } else { res.status(403).json({error:"Sin permiso"}) }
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
