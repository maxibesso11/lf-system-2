import cookieSession from "./cookies.js";

const tdaConsumition = {};

tdaConsumition.getConsumition = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM CONSUMITION",(err,rows)=>{
                    if(!err){
                        res.json(rows)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    }
}

tdaConsumition.saveConsumition = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
            req.getConnection((err,conn)=>{
                if(!err){
                    // make a select query getting the truck id and after inser into the full data
                    conn.query("SELECT * FROM SERVICE WHERE service_id = ?",[req.body.consumition_service],(err,customers)=>{
                        if(!err){
                            req.body.consumition_truck = customers[0].truck
                             conn.query("INSERT INTO CONSUMITION set ?",[req.body],(err,rows)=>{
                        if(err){
                            res.render("err",{err:err})
                        } else {
                            var operation_values = {operation_concept:req.body.consumition_concept,
                                operation_amount:req.body.consumition_amount,
                                operation_acount:req.body.consumition_acount
                            }
                            conn.query("INSERT INTO OPERATION SET ?",[operation_values],(err,rows)=>{
                                if(!err){
                                console.log("success",operation_values)
                                res.redirect("/tda/consumition")
                                } else{ 
                                    res.render("err",{err:err})
                                }
                            })
                        }
                    })
                        } else {  res.render("err",{err:err})    }
                    })
                } else { res.render("err",{err:err})  }

            })
        } else { res.redirect("/login") }
}

tdaConsumition.deleteConsumition = (req,res) =>{
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((conn_err,conn)=>{
            if(conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("DELETE FROM CONSUMITION WHERE consumition_id = ?",[req.params.id],(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/consumition")
                    }
                }
            )
            }
        })
    } else {
        res.redirect("/tda/consumition")
    }
};

tdaConsumition.updateConsumition =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
       
        const data = req.body;
        const  id  = req.params.id;
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("UPDATE CONSUMITION set ? WHERE consumition_id= ?", [req.body, id],(err,rows)=>{
                    if (err) {
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/consumition")
                    }
                })
            }
    })
    } else { res.redirect("/login") }
});






export default tdaConsumition;