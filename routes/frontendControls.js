const frontendControls = {};
import { verify } from "crypto";
import cookieSession from "./cookies.js";
import { access } from "fs";


const SeparePlace = (rows,lists) => {
    const SepareLists = [];
    const SepareListWithContent = [];
    for(var i=0;i<lists.length;i++){
        SepareLists.push({list_id:lists[i].list_id,list_name:lists[i].list_name,content:[],sucursal:lists[i].sucursal})
    }
    for(var i=0;i<rows.length;i++){
        for(var j=0;j<lists.length;j++){
            if(rows[i].AV_LIST==lists[j].list_id){
                SepareLists[j].content.push(rows[i])
            }
        }
    }
    
    for(var i=0;i<SepareLists.length;i++){
        if(SepareLists[i].content.length>0){
            SepareListWithContent.push(SepareLists[i])
        }
    }
    return SepareListWithContent;
}




frontendControls.home = (req,res) =>{
    if(cookieSession.verifyCookie(req,1)){
        res.render("home2",{access_level:cookieSession.getCookieAccess(req),username:req.cookies.user})
    } else {
        res.redirect("/login")
    }
}

frontendControls.truckDrivers = (req,res) =>{
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
            var page = req.params.page * 100
                conn.query("SELECT * FROM truckdrivers LIMIT 100 OFFSET "+page,(err,rows)=>{
                    if(err){
                    res.render("err",{err:err})
                    } else {
                        conn.query("SELECT COUNT(truck_driver_id) AS tdCount FROM truckdrivers ",(err,count)=>{
                            if(err){
                            res.render("err",{err:err})
                            } else {
                                var rows_length = 0;
                                
                                res.render("truckdrivers",
                            {data:rows,page:Number(req.params.page),rows_length:Math.ceil(count[0].tdCount/100),access_level:cookieSession.getCookieAccess(req)})
                            }
                        })
                    }
            })
            } else { res.render("err",{err:err}) }
        })
    } else {
        res.redirect("/login")
    }
};


frontendControls.available = (req,res) =>{
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM AVAILABLE LEFT  JOIN TRUCKDRIVERS ON AVAILABLE.TRUCKDRIVER_ID = TRUCKDRIVERS.TRUCK_DRIVER_ID ORDER BY POSITION;",(err,customers)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        conn.query("SELECT * FROM AVAILABLE_LIST",(err,lists)=>{
                            if(!err){
                                for(var i=0;i<customers.length;i++){
                                var myDate = new Date(customers[i].date)
                                customers[i].date = myDate.toLocaleTimeString() + " " + myDate.toLocaleDateString()
                                if(myDate.getHours()<10){
                                    var hours = "0" + myDate.getHours()
                                } else {
                                    var hours = myDate.getHours()
                                }
                                if(myDate.getMinutes()<10){
                                    var minutes = "0"+myDate.getMinutes()
                                } else {
                                    var minutes = myDate.getMinutes()
                                }
                                customers[i].myDate = hours+":"+minutes+"  "+ myDate.getDate() + "/" + (myDate.getMonth() + 1) + "/" + myDate.getFullYear()
                                }
                                const SeparedRows = SeparePlace(customers,lists)
                                res.render("available",{lists:SeparedRows})
                            } else {
                                res.render("err",{err:err})
                            }
                        })
                    }
                })
            } else {  res.render("err",{err:err}) }
        })
    } else {
        res.redirect("/login")
    }
};
frontendControls.carriages = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
       req.getConnection((err,conn)=>{
        if(!err){
            conn.query("SELECT * FROM CARRIAGE LEFT  JOIN CLIENT ON CARRIAGE.CLIENT_OWNER_ID = CLIENT.ID ;",(err,carriage_rows)=>{
                if(!err){
                    conn.query("SELECT * FROM CLIENT",(err,clients_rows)=>{
                        if(!err) {
                            var options = {
                                month: "short"
                              };
                            for(var i = 0; i<carriage_rows.length;i++){
                                var myDate = new Date(carriage_rows[i].date_added)
                                carriage_rows[i].date_added = myDate.getDate()
                                carriage_rows[i].date_added_month = myDate.toLocaleDateString("es-AR",options)
                            }




                            res.render("carriages.ejs",{carriage_data:carriage_rows,clients_data:clients_rows,access_level:cookieSession.getCookieAccess(req)})
                        } else {  res.render("err",{err:err})  }
                    })
                } else {  res.render("err",{err:err}) }
            })
        } else {  res.render("err",{err:err}) }
       })
    } else { res.redirect("/login") }
};


frontendControls.asCarriage = (req,res) =>{
    if(cookieSession.verifyCookie(req,1)){
       var page = req.params.page * 200
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM CARRIAGE_ASIGNED LEFT JOIN CARRIAGE ON CARRIAGE_ASIGNED.carriage_id = carriage.carriage_id LEFT JOIN TRUCKDRIVERS ON CARRIAGE_ASIGNED.TRUCK_DRIVER_ASIGNED = TRUCKDRIVERS.TRUCK_DRIVER_ID order by CARRIAGE_ASIGNED.date DESC LIMIT 200 OFFSET " + page,(err,rows)=>{
                    if(!err){
                        conn.query("SELECT COUNT(*) AS caCount FROM CARRIAGE_ASIGNED",(err,count)=>{
                            if(!err){
                                var options = {
                                    month: "short"
                                };
                                for(var i = 0; i<rows.length;i++){
                                    var myDate = new Date(rows[i].date)
                                    rows[i].date_added = myDate.getDate()
                                    rows[i].date_added_month = myDate.toLocaleDateString("es-AR",options)
                                }
                                res.render("ascarriage",{data:rows,page:Number(req.params.page),rows_length:Math.ceil(count[0].caCount/200)})
                            } else {
                                res.render("err",{err:err})
                            }
                        })
                    } else {  res.render("err",{err:err})}
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

frontendControls.users = (req,res) =>{
    if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM USERS",(err,customers)=>{
                    if(err){
                        res.render("err",{err:err})
                    };
                    res.render("users",{
                        data:customers,msg:req.query.msg
                    })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }
}


frontendControls.billing = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM TRUCKDRIVERS",(err,customers)=>{
                    if(err){
                        res.render("err",{err:err})
                    };
                    res.render("billing",{
                        data:customers
                    })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   
}

frontendControls.lists = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM available_list",(err,customers)=>{
                    if(err){
                        res.render("err",{err:err})
                    };
                    res.render("lists",{
                        data:customers,access_level:cookieSession.getCookieAccess(req),username:req.cookies.user
                    })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   
}

frontendControls.tda = (req,res) => {
if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM available_list",(err,customers)=>{
                    if(err){
                        res.render("err",{err:err})
                    };
                    res.render("tda",{
                        data:customers,access_level:cookieSession.getCookieAccess(req),username:req.cookies.user
                    })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   

}

frontendControls.tdaService= (req,res) => {

if(cookieSession.verifyCookie(req,3)){

        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM SERVICE INNER JOIN TRUCK ON truck.truck_id = SERVICE.truck INNER JOIN ACOUNT ON ACOUNT.acount_id = SERVICE.client ",(err,customers)=>{
                    if(err){
                        res.render("err",{err:err})
                    };
                    conn.query("SELECT * FROM CONSUMITION INNER JOIN ACOUNT ON CONSUMITION.consumition_acount = ACOUNT.acount_id",(err,rows)=>{
                        if(!err){
                            var consumitions = {}
                            var consumition_elements = []
                            for(var i=0;i<customers.length;i++){
                                consumition_elements = []
                                for(var j=0;j<rows.length;j++){
                                    if(customers[i].service_id==rows[j].consumition_service){
                                        consumition_elements.push(rows[j])
                                    }
                                }
                                consumitions[customers[i].service_id] = consumition_elements
                                customers[i].consumitions = consumitions[customers[i].service_id]
                            }


                            var options = {
                                    month: "short"
                                };
                                for(var i = 0; i<customers.length;i++){
                                    var myDate = new Date(customers[i].date_origin)
                                    customers[i].date_origin = myDate.getDate() + "/" + (myDate.getMonth() + 1) + "/" + myDate.getFullYear()
                                    if(customers[i].date_finish){
                                        var myDateFinish = new Date(customers[i].date_finish)
                                        customers[i].date_finish = myDateFinish.getDate() + "/" + (myDateFinish.getMonth() + 1) + "/" + myDateFinish.getFullYear()
                                    }
                                }
                    res.render("tdaService",{
                        data:customers,access_level:cookieSession.getCookieAccess(req),username:req.cookies.user
                    })
                        }  else {  res.render("err",{err:err}) }
                    })
                     
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   
}

frontendControls.tdaServiceByTruck = (req,res) => {

if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM SERVICE WHERE TRUCK = ?",[req.params.id],(err,customers)=>{
                    if(err){
                        res.render("err",{err:err})
                    };
                     var options = {
                                    month: "short"
                                };
                                for(var i = 0; i<customers.length;i++){
                                    var myDate = new Date(customers[i].date_origin)
                                    customers[i].date_origin = myDate.getDate() + "/" + (myDate.getMonth() + 1) + "/" + myDate.getFullYear()
                                    if(customers[i].date_finish){
                                        var myDateFinish = new Date(customers[i].date_finish)
                                        customers[i].date_finish = myDateFinish.getDate() + "/" + (myDateFinish.getMonth() + 1) + "/" + myDateFinish.getFullYear()
                                    }
                                }
                    res.render("tdaService",{
                        data:customers,access_level:cookieSession.getCookieAccess(req),username:req.cookies.user
                    })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   

}


frontendControls.tdaTrucks= (req,res) => {
if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM TRUCK",(err,customers)=>{
                    if(err){
                        res.render("err",{err:err})
                    };
                    res.render("tdaTrucks",{
                        data:customers,access_level:cookieSession.getCookieAccess(req)
                    })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   

}


frontendControls.tdaMovements= (req,res) => {
if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){ 
                conn.query("SELECT * FROM ACOUNT",(err,customers)=>{
                        if(err){
                            res.render("err",{err:err})
                        }
                        res.render("tdaMovements",{
                            data:customers,access_level:cookieSession.getCookieAccess(req),username:req.cookies.user
                        })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   
}

frontendControls.tdaOperation= (req,res) => {
if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){ 
                conn.query("SELECT * FROM OPERATION INNER JOIN ACOUNT ON ACOUNT.acount_id = OPERATION.operation_acount ORDER BY operation_date DESC",(err,customers)=>{
                        if(err){
                            res.render("err",{err:err})
                        }
                        var options = {
                                    month: "short"
                                };
                                for(var i = 0; i<customers.length;i++){
                                    var myDate = new Date(customers[i].operation_date)
                                    customers[i].operation_date = myDate.getDate() + "/" + (myDate.getMonth() + 1) + "/" + myDate.getFullYear()
                                    
                                }

                        res.render("tdaOperation",{
                            data:customers,access_level:cookieSession.getCookieAccess(req),username:req.cookies.user
                        })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   
}

frontendControls.tdaOperationSearch = (req,res) => {
if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){ 
                var query = req.query;
                if(!query.search){
                    query.search=""
                }
                conn.query("SELECT * FROM OPERATION INNER JOIN ACOUNT ON ACOUNT.acount_id = OPERATION.operation_acount WHERE acount_name LIKE '%" + query.search + "%' ORDER BY operation_date DESC",(err,customers)=>{
                        if(err){
                            res.render("err",{err:err})
                        }
                        var options = {
                                    month: "short"
                                };
                                for(var i = 0; i<customers.length;i++){
                                    var myDate = new Date(customers[i].operation_date)
                                    customers[i].operation_date = myDate.getDate() + "/" + (myDate.getMonth() + 1) + "/" + myDate.getFullYear()
                                    
                                }

                        res.render("tdaOperation",{
                            data:customers,access_level:cookieSession.getCookieAccess(req),username:req.cookies.user
                        })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   
}


frontendControls.tdaConsumition = (req,res) => {
if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){ 
                conn.query("SELECT * FROM CONSUMITION INNER JOIN SERVICE ON SERVICE.service_id = CONSUMITION.consumition_service INNER JOIN TRUCK ON TRUCK.truck_id = CONSUMITION.consumition_truck INNER JOIN ACOUNT ON ACOUNT.acount_id = CONSUMITION.consumition_acount ORDER BY consumition_date DESC",(err,customers)=>{
                        if(err){
                            res.render("err",{err:err})
                        }
                        for(var i = 0; i<customers.length;i++){
                            var myDate = new Date(customers[i].consumition_date)
                            customers[i].consumition_date = myDate.getDate() + "/" + (myDate.getMonth() + 1) + "/" + myDate.getFullYear()
                        }
                        res.render("tdaConsumition",{
                            data:customers,access_level:cookieSession.getCookieAccess(req),username:req.cookies.user
                        })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   
}

frontendControls.tdaConsumitionByTruck = (req,res) => {
if(cookieSession.verifyCookie(req,3)){
        req.getConnection((err,conn)=>{
            if(!err){ 
                conn.query("SELECT * FROM CONSUMITION INNER JOIN SERVICE ON SERVICE.service_id = CONSUMITION.consumition_service INNER JOIN TRUCK ON TRUCK.truck_id = CONSUMITION.consumition_truck INNER JOIN ACOUNT ON ACOUNT.acount_id = CONSUMITION.consumition_acount WHERE CONSUMITION.consumition_truck = ? ORDER BY consumition_date DESC",[req.params.id],(err,customers)=>{
                        if(err){
                            res.render("err",{err:err})
                        }
                        for(var i = 0; i<customers.length;i++){
                            var myDate = new Date(customers[i].consumition_date)
                            customers[i].consumition_date = myDate.getDate() + "/" + (myDate.getMonth() + 1) + "/" + myDate.getFullYear()
                        }
                        res.render("tdaConsumition",{
                            data:customers,access_level:cookieSession.getCookieAccess(req),username:req.cookies.user
                        })
                });
            } else { res.render("err",{err:err})  }
        })
    } else { res.redirect("/login") }   
}


export default frontendControls;