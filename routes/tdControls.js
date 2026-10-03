import cookieSession from "./cookies.js";

const tdControls = {};

tdControls.get = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM TRUCKDRIVERS ORDER BY FULL_NAME",(err,rows)=>{
                    if(!err){
                        res.json(rows)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    }
}


tdControls.save = ((req,res)=>{
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            var page = req.body.page
            if(!err){
                if(req.body.scalable == "on"){
                    req.body.scalable = 1
                } else {
                    req.body.scalable = 0
                }
                conn.query("INSERT INTO truckdrivers set ?",[req.body],(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/truckdrivers/0")
                    }
                    
                })
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }
});

tdControls.delete = (req,res) =>{
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((conn_err,conn)=>{
            if(conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("DELETE FROM truckdrivers WHERE truck_driver_id = ?",[req.params.id],(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/truckdrivers/0")
                    }
                }
            )
            }
        })
    } else {
        res.redirect("/truckdrivers/0")
    }
};



tdControls.update =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
        if(req.body.scalable == "on"){
            req.body.scalable = 1
        } else {
            req.body.scalable = 0
        }
        const data = req.body;
        const  id  = req.params.id;
        const newData = {full_name:data.full_name,scalable:data.scalable,phone_number:data.phone_number,cuit:data.cuit,
        adress:data.adress,plates:data.plates,company_name:data.company_name};
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("UPDATE truckdrivers set ? WHERE truck_driver_id = ?", [newData, id],(err,rows)=>{
                    if (err) {
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/truckdrivers/0")
                    }
                })
            }
    })
    } else { res.redirect("/login") }
});

tdControls.search = (req,res) =>{
    if(cookieSession.verifyCookie(req,1)){
        var query = req.query;
        var myQuery = {column:""}
        var search = true
        if(query.search){
            if(query.full_name){
                myQuery = {column:"full_name"}
            } else if (query.company_name){
                myQuery = {column:"company_name"}
            } else if (query.scalableSearch){
                myQuery = {column:"scalable"}
                query.search=1
            } else if (query.direction){
                myQuery = {column:"adress"}
            } else {
                myQuery = {column:"full_name"}
            }
        req.getConnection((err,conn)=>{
           if(!err){
            if(search){
                var sqlQuery = "SELECT * FROM truckdrivers WHERE " + myQuery.column + " LIKE '%" + query.search + "%'"
            } else {
                var sqlQuery = "SELECT * FROM truckdrivers"
            }
            conn.query(sqlQuery,(err,rows)=>{
                if(err){
                    res.render("err",{err:err})
                } else {
                    res.render("truckdrivers",{data:rows,access_level:cookieSession.getCookieAccess(req),page:1,rows_length:1})
                }
            })
           } else { res.render("err",{err:err}) }
        })
    } else {
        res.redirect("/truckdrivers/0")
    }
    } else { res.redirect("/login")}
}


tdControls.searchTest = (req,res) =>{
    if(cookieSession.verifyCookie(req,1)){
        var query = req.query;
        var myQuery = {column:""}
        var search = true
        if(query.search){
            if(query.full_name){
                myQuery = {column:"full_name"}
            } else if (query.company_name){
                myQuery = {column:"company_name"}
            } else if (query.scalableSearch){
                myQuery = {column:"scalable"}
                query.search=1
            } else if (query.direction){
                myQuery = {column:"adress"}
            } else {
                myQuery = {column:"full_name"}
            }
        req.getConnection((err,conn)=>{
           if(!err){
            if(search){
                var sqlQuery = "SELECT * FROM truckdrivers WHERE " + myQuery.column + " LIKE '%" + query.search + "%'"
            } else {
                var sqlQuery = "SELECT * FROM truckdrivers"
            }
            conn.query(sqlQuery,(err,rows)=>{
                if(err){
                    res.render("err",{err:err})
                } else {
                    res.render("truckdrivers",{data:rows,access_level:cookieSession.getCookieAccess(req)})
                }
            })
           } else { res.render("err",{err:err}) }
        })
    } else {
        res.redirect("/truckdrivers")
    }
    } else { res.redirect("/login")}
}





tdControls.updateBilling =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
        const data = req.body;
        const  id  = req.params.id;
        const newData = {direct:data.direct};
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("UPDATE truckdrivers set ? WHERE truck_driver_id = ?", [newData, id],(err,rows)=>{
                    if (err) {
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/billing")
                    }
                })
            }
    })
    } else { res.redirect("/login") }
});




export default tdControls;