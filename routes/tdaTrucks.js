import cookieSession from "./cookies.js";

const tdaTruckControls = {};

tdaTruckControls.get = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM TRUCK",(err,rows)=>{
                    if(!err){
                        res.json(rows)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    }
}

tdaTruckControls.save = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
            req.getConnection((err,conn)=>{
                if(!err){
                    req.body.truck_year = "";
                    req.body.secondary_year = "";
                    conn.query("INSERT INTO TRUCK set ?",[req.body],(err,rows)=>{
                        if(err){
                            res.render("err",{err:err})
                        } else {
                            res.redirect("/tda/trucks")
                        }
                    })
                } else { res.render("err",{err:err})  }
            })
        } else { res.redirect("/login") }
}

tdaTruckControls.delete = (req,res) =>{
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((conn_err,conn)=>{
            if(conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("DELETE FROM TRUCK WHERE truck_id = ?",[req.params.id],(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/trucks")
                    }
                }
            )
            }
        })
    } else {
        res.redirect("/tda/trucks")
    }
};

tdaTruckControls.update =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
       
        const data = req.body;
        const  id  = req.params.id;
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("UPDATE TRUCK set ? WHERE truck_id= ?", [req.body, id],(err,rows)=>{
                    if (err) {
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/trucks")
                    }
                })
            }
    })
    } else { res.redirect("/login") }
});


export default tdaTruckControls;
