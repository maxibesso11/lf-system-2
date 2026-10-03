import cookieSession from "./cookies.js";

const carriageAsignedControls = {}


carriageAsignedControls.get = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM carriage_asigned",(err,rows)=>{
                    if(!err){
                        res.json(rows)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
};

carriageAsignedControls.create = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){

        req.getConnection((err,conn)=>{
            if(!err){
                const data = {carriage_id:req.body.carriage_id,truck_driver_asigned:req.body.truck_driver_asigned,sucursal:req.body.sucursal}
                conn.query("INSERT INTO CARRIAGE_ASIGNED SET ?",[data],(err,rows)=>{
                    if(!err){
                        conn.query("DELETE FROM AVAILABLE WHERE AVAILABLE_ID = ?",[req.body.AVAILABLE_ID],(err,rows)=>{
                            if(!err){
                                res.redirect("/available")

                            } else { res.render("err",{err:err}) }
                        })
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err})}
        })
    } else { res.redirect("/login") }
};


carriageAsignedControls.delete = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        var page = req.params.page
        req.getConnection((err,conn)=>{
            if(!err){
                const id = req.params.id
                conn.query("DELETE FROM CARRIAGE_ASIGNED WHERE ID = ?",[id],(err,rows)=>{
                    if(!err){
                        res.redirect("/ascarriage/"+page)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}



carriageAsignedControls.update = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        var page = req.params.page
        req.getConnection((err,conn)=>{
            if(!err){
                var data = {status:"Pendiente"}
                const id = req.params.id
                if ( req.params.status == "complete"){
                    data = {status:"Finalizada"}
                } else {
                   data = {status:"Pendiente"}
                }
                conn.query("UPDATE CARRIAGE_ASIGNED SET ? WHERE ID = ?",[data,id],(err,rows)=>{
                    if(!err){
                        res.redirect("/ascarriage/"+page)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

carriageAsignedControls.updateChangeCarriage = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        var page = req.params.page
        req.getConnection((err,conn)=>{
            if(!err){
                var data = {status:"Pendiente",carriage_id:req.body.carriage_id}
                
                conn.query("UPDATE CARRIAGE_ASIGNED SET ? WHERE ID = ?",[data,req.params.id],(err,rows)=>{
                    if(!err){
                        res.redirect("/ascarriage/"+page)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}


carriageAsignedControls.search = (req,res) =>{
    if(cookieSession.verifyCookie(req,1)){
        var query = req.query;
        var myQuery = {table:"",column:""}
        var search = true
        if(query.search){
            if(query.full_name){
                myQuery = {table:"truckdrivers",column:"full_name"}
            } else if (query.status){
                myQuery = {table:"carriage_asigned",column:"status"}
            } else if (query.destiny){
                myQuery = {table:"carriage",column:"destiny"}
            } else if (query.carriage_name){
                myQuery = {table:"carriage",column:"carriage_name"}
            } else {
                myQuery = {table:"truckdrivers",column:"full_name"}
            }
            req.getConnection((err,conn)=>{
                if(!err){
                    if(search){
                        var sqlQuery =" SELECT * FROM CARRIAGE_ASIGNED LEFT JOIN CARRIAGE ON CARRIAGE_ASIGNED.carriage_id = carriage.carriage_id LEFT JOIN TRUCKDRIVERS ON CARRIAGE_ASIGNED.TRUCK_DRIVER_ASIGNED = TRUCKDRIVERS.TRUCK_DRIVER_ID WHERE "+myQuery.table+"."+myQuery.column +" LIKE '%"+query.search+"%' order by CARRIAGE_ASIGNED.date DESC;"
                    } else {
                        var sqlQuery =" SELECT * FROM CARRIAGE_ASIGNED LEFT JOIN CARRIAGE ON CARRIAGE_ASIGNED.carriage_id = carriage.carriage_id LEFT JOIN TRUCKDRIVERS ON CARRIAGE_ASIGNED.TRUCK_DRIVER_ASIGNED = TRUCKDRIVERS.TRUCK_DRIVER_ID order by CARRIAGE_ASIGNED.date DESC;"

                    }
                    conn.query(sqlQuery,(err,rows)=>{
                        if(!err){
                            var options = {
                                month: "short"
                              };
                            for(var i = 0; i<rows.length;i++){
                                var myDate = new Date(rows[i].date)
                                rows[i].date_added = myDate.getDate()
                                rows[i].date_added_month = myDate.toLocaleDateString("es-AR",options)
                            }
                            res.render("ascarriage",{data:rows,page:0,rows_length:1})
                        } else { res.render("err",{err:err}) } 
                    })
                }else { res.render("err",{err:err}) }
                })
        } else {
            res.redirect("/ascarriage")
        }

    } else { res.redirect("/login") }
}

export default carriageAsignedControls;

