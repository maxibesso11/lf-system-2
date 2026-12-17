import cookieSession from "./cookies.js";
const avlControls = {};

avlControls.get = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM available_list",(err,customers)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.json({rows:customers})
                    }
                })
            } else {
                res.redirect("/panel")
            }
        })
    }  else { res.redirect("/login") }
}


avlControls.save = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
            req.getConnection((err,conn)=>{
                if(!err){
                    conn.query("INSERT INTO available_list set ?",[req.body],(err,rows)=>{
                                if(err){
                                    res.render("err",{err:err})
                                } else {
                                    res.redirect("/lists")
                                }  
                            }) 
                } else {
                    res.redirect("/lists")
                }
            })
        }  else { res.redirect("/login") }
};

avlControls.delete = (req,res) => {
   if(cookieSession.verifyCookie(req,3)){
           req.getConnection((conn_err,conn)=>{
               if(conn_err){
                   res.render("err",{err:conn_err})
               } else {
                   conn.query("DELETE FROM available_list WHERE list_id = ?",[req.params.id],(err,rows)=>{
                       if(err){
                           res.render("err",{err:err})
                       } else {
                           res.redirect("/lists")
                       }
                   }
               )
               }
           })
       } else { res.redirect("/lists") }

}


export default avlControls;
