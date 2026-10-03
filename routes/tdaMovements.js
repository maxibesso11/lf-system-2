import cookieSession from "./cookies.js";

const tdaMovements = {};

tdaMovements.getAcounts = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM ACOUNT",(err,rows)=>{
                    if(!err){
                        res.json(rows)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    }
}

tdaMovements.saveAcount = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
            req.getConnection((err,conn)=>{
                if(!err){
                    conn.query("INSERT INTO ACOUNT set ?",[req.body],(err,rows)=>{
                        if(err){
                            res.render("err",{err:err})
                        } else {
                            res.redirect("/tda/movements")
                        }
                    })
                } else { res.render("err",{err:err})  }
            })
        } else { res.redirect("/login") }
}

tdaMovements.deleteAcount = (req,res) =>{
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((conn_err,conn)=>{
            if(conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("DELETE FROM ACOUNT WHERE acount_id = ?",[req.params.id],(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/movements")
                    }
                }
            )
            }
        })
    } else {
        res.redirect("/tda/movements")
    }
};

tdaMovements.updateAcount =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
       
        const data = req.body;
        const  id  = req.params.id;
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("UPDATE ACOUNT set ? WHERE acount_id= ?", [req.body, id],(err,rows)=>{
                    if (err) {
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/movements")
                    }
                })
            }
    })
    } else { res.redirect("/login") }
});

tdaMovements.searchAcount = (req,res) =>{
    if(cookieSession.verifyCookie(req,1)){
        var query = req.query;
        var myQuery = {column:""}
        var search = true
            req.getConnection((err,conn)=>{
            if(!err){
                if(search){
                    var sqlQuery = "SELECT * FROM ACOUNT WHERE acount_name LIKE '%" + query.search + "%'"
                } else {
                    var sqlQuery = "SELECT * FROM ACOUNT"
                }
                conn.query(sqlQuery,(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.render("tdaMovements",{data:rows,access_level:cookieSession.getCookieAccess(req),page:1,rows_length:1})
                    }
                })
            } else { res.render("err",{err:err}) }
            })
    } else { res.redirect("/tda/movement")}
}






tdaMovements.getOperations = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                var initial_date = new Date(req.params.initial_date);
                var finish_date = new Date(req.params.finish_date);
                var customers_into_date = []
                var last_amout = 0 
                conn.query("SELECT * FROM OPERATION WHERE operation_acount = ? ",[req.params.id],(err,customers)=>{
                    if(!err){

                        for(var i = 0; i<customers.length;i++){
                            if(customers[i].operation_date < initial_date){
                                    last_amout = last_amout + parseFloat(customers[i].operation_amount)
                                }
                            if(  customers[i].operation_date >= initial_date && customers[i].operation_date <= finish_date ){
                                    var myDate = new Date(customers[i].operation_date)
                                    customers[i].operation_date = myDate.getDate() + "/" + (myDate.getMonth() + 1) + "/" + myDate.getFullYear()
                                    customers_into_date.push(customers[i])
                                }
                            }
                        res.json({customers:customers_into_date,last_amount:last_amout})
                    } else { 
                        console.log(err)
                        res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    }
}

tdaMovements.saveOperations = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
            req.getConnection((err,conn)=>{
                if(!err){

                    req.body.operation_amount = parseFloat( req.body.operation_amount)
                    req.body.operation_acount = req.params.id
                    conn.query("INSERT INTO OPERATION set ?",[req.body],(err,rows)=>{
                        if(err){
                            res.render("err",{err:err})
                        } else {
                            res.redirect("/tda/movements")
                        }
                    })
                } else { res.render("err",{err:err})  }
            })
        } else { res.redirect("/login") }
}

tdaMovements.deleteOperations = (req,res) =>{
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((conn_err,conn)=>{
            if(conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("DELETE FROM OPERATION WHERE operation_id = ?",[req.params.id],(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/movement/operation")
                    }
                }
            )
            }
        })
    } else {
        res.redirect("/tda/movements")
    }
};

tdaMovements.updateOperation =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.body.operation_amount = parseFloat( req.body.operation_amount)
        const data = req.body;
        const  id  = req.params.id;
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("UPDATE OPERATION set ? WHERE operation_id= ?", [req.body, id],(err,rows)=>{
                    if (err) {
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/movement/operation")
                    }
                })
            }
    })
    } else { res.redirect("/login") }
});





export default tdaMovements;