import cookieSession from "./cookies.js";

const tdaServiceControls = {};

tdaServiceControls.get = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM SERVICE INNER JOIN TRUCK ON truck = TRUCK.truck_id",(err,rows)=>{
                    if(!err){
                        res.json(rows)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    }
}

tdaServiceControls.save = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
            req.getConnection((err,conn)=>{
                if(!err){
                    req.body.service_price = parseFloat( req.body.service_price)

                    req.body.value =0
                    req.body.status = "POR COMENZAR"
                    conn.query("INSERT INTO SERVICE set ?",[req.body],(err,rows)=>{
                        if(err){
                            res.render("err",{err:err})
                        } else {
                            res.redirect("/tda/service")
                        }
                    })
                } else { res.render("err",{err:err})  }
            })
        } else { res.redirect("/login") }
}

// AGREGAR FECHA DE ARRIBO (STATUS 2), AGREGAR FECHA DESCARGA (STATUS 3), AGREGAR STATUS 4 (FACTURADO) ,
//  AGREGAR KG DE DESCARGA PARA SETEAR VALORES BRUTOS Y NETOS, AGREGAR GASTOS CON CONCEPTO

tdaServiceControls.delete = (req,res) =>{
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((conn_err,conn)=>{
            if(conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("DELETE FROM SERVICE WHERE service_id = ?",[req.params.id],(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/service")
                    }
                }
            )
            }
        })
    } else {
        res.redirect("/tda/service")
    }
};

tdaServiceControls.update =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.body.service_price = parseFloat( req.body.service_price)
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

tdaServiceControls.updateStatus =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
        const  id  = req.params.id;
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                req.body = {}
                if(req.params.status=="POR COMENZAR"){
                    req.body.status = "EN CURSO"
                } else if ( req.params.status=="EN CURSO" ){
                    req.body.date_arribe = new Date();
                    req.body.status = "EN DESTINO";
                }  else if ( req.params.status=="EN DESTINO" ){
                    req.body.date_finish = new Date();
                    req.body.status = "FINALIZADO"
                } else if ( req.params.status=="FINALIZADO" ){
                    req.body.status = "FACTURADO"
   
                } if (req.params.status == "FACTURADO") {
                    req.body.status = "FACTURADO"
                }
                conn.query("UPDATE SERVICE set ? WHERE service_id= ?", [req.body, id],(err,rows)=>{
                    if (err) {
                        res.render("err",{err:err})
                    } else {
                        console.log(rows)
                        res.redirect("/tda/service")
                    }
                })
            }
    })
    } else { res.redirect("/login") }
});

tdaServiceControls.setResult =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
        const  id  = req.params.id;
        req.body.result = parseFloat( req.body.result)

        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                req.body.date_finish = new Date();
                req.body.status = "FINALIZADO"
                console.log(req.body.price_type)
                if(req.body.price_type=="1"){
                    //precio por tn
                    req.body.value = req.body.result * req.body.service_price
                } else if (req.body.price_type=="2"){
                    //precio por km
                    req.body.value = req.body.result * req.body.service_price
                } else {
                    //precio fijo
                    req.body.value = req.body.service_price
                }
                req.body.value = req.body.value - req.body.value * req.body.comision;
                req.body.finish_value = req.body.value * 1.21;
                conn.query("UPDATE SERVICE set ? WHERE service_id= ?", [req.body, id],(err,rows)=>{
                    if (err) {
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/service")
                    }
                })
            }
    })
    } else { res.redirect("/login") }
});

tdaServiceControls.setIdentifier =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
        const  id  = req.params.id;
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                req.body.status = "EN CURSO"
                conn.query("UPDATE SERVICE set ? WHERE service_id= ?", [req.body, id],(err,rows)=>{
                    if (err) {
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/service")
                    }
                })
            }
    })
    } else { res.redirect("/login") }
});



tdaServiceControls.setExpenses =  ((req, res) => {
    if(cookieSession.verifyCookie(req,1)){
        const  id  = req.params.id;
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                if(req.body.status=="FINALIZADO"){
                    if(req.body.price_type=="1" || req.body.price_type=="2"){
                        req.body.value = req.body.service_price * req.body.result
                    } else {
                        req.body.value = req.body.service_price
                    }
                    req.body.value = req.body.value - req.body.value*req.body.comision
                    req.body.finish_value =  req.body.value * 1.21
                }
                
                conn.query("UPDATE SERVICE set ? WHERE service_id= ?", [req.body, id],(err,rows)=>{
                    if (err) {
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/tda/service")
                    }
                })
            }
    })
    } else { res.redirect("/login") }
});

export default tdaServiceControls;