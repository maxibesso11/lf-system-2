import { type } from "os";
import cookieSession from "./cookies.js"

const movementControls = {}

const getLastPosition = (customers)=>{
    var current_position = 0
    for(var i = 0; i < customers.length; i++){
        if(customers[i].position >= current_position){
            current_position = customers[i].position + 1;
        }
    }
    if(current_position==0){
        current_position = 1;
    }
    return current_position
};

const getId = (customers,myId)=>{
    var myPositionInit = 0
    var MyElementIndex = 0
    var idToChange = 0
    var positionEnd = 0
    var objectInit = {}
    var objectEnd = {}
    for(var i = 0;i<customers.length;i++){
        if(myId==customers[i].id){
            myPositionInit = customers[i].position
            objectInit = customers[i]
            MyElementIndex = i
        }
    }


    
    if(MyElementIndex!=0){
        objectEnd = customers[MyElementIndex-1]
        positionEnd = customers[MyElementIndex-1].position;
        objectInit.position = positionEnd
        objectEnd.position = myPositionInit
        idToChange = customers[MyElementIndex-1].id;
        
        return {idToChange:idToChange,positionEnd:positionEnd,positionInit:myPositionInit,RequiredMove:true,objectEnd:objectEnd,objectInit:objectInit}
    } else {
        idToChange = 1
        return {id:idToChange,posEnd:positionEnd,posInit:myPositionInit,RequiredMove:false}     
    }
}


movementControls.calendar = (req,res) =>{
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM MOVEMENT WHERE STATUS='Pendiente' AND TYPE=2",(err,rows)=>{
                    if(!err){
                        for(var i=0;i<rows.length;i++){
                            var date = new Date(rows[i].payment_date)
                            var month =  (date.getMonth() + 1)
                            var day = date.getDate()
                            if(month<10){
                                month = "0" + month
                            };
                            if(day<10){
                                day = "0" + day
                            };
                            rows[i].payment_date = date.getFullYear() + "-" + month + "-" + day
                        }
                        res.render("calendar",{data:rows})
                    } else { res.render("err",{err:err}) }
                })
            } else {  res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

movementControls.main = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM MOVEMENT WHERE STATUS='Realizado' ORDER BY REGISTRATION_DATE DESC",(err,rows)=>{
                    if(!err){
                        for(var i=0;i<rows.length;i++){
                            var myDate = new Date(rows[i].registration_date)
                            var myDatePayment = new Date(rows[i].payment_date)
                            rows[i].payment_date = myDatePayment.toLocaleTimeString() + " " + myDatePayment.toLocaleDateString()
                            rows[i].registration_date = myDate.toLocaleTimeString() + " " + myDate.toLocaleDateString()
                        }
                        res.render("movementsMain",{data:rows})
                    } else { res.render("err",{err:err})}
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}



movementControls.insertPaymentReq = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
           if(!err){
            conn.query("SELECT * FROM MOVEMENT WHERE TYPE=3 order by position",(err,rows)=>{
                if(!err){
                    const position = getLastPosition(rows)
                    const data = {concept:req.body.concept,type:3,amount:req.body.amount,status:"Pendiente",position:position}
                    conn.query("INSERT INTO movement SET ?",[data],(err,rows)=>{
                        if(!err){
                            res.redirect("/movements-main/pending")
                        } else { res.render("err",{err:err}) }
                    })
                } else { res.render("err",{err:err}) }
            })
           } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }    

};

movementControls.deleteMovement = (req,res) =>{
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("DELETE FROM MOVEMENT WHERE ID = ?",[req.params.id],(err,rows)=>{
                    if(!err){
                        res.redirect("/movements-main/" + req.params.next)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
};

movementControls.updatePendingPosition = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * from movement where type=3 order by position",(err,rows)=>{
                    if(!err){
                        const id = req.params.id
                        const idToChange = getId(rows,id);
                       if(idToChange.RequiredMove){
                        conn.query("UPDATE movement set ? WHERE id = ?", [idToChange.objectEnd, idToChange.idToChange],(err,rows)=>{
                            if (err) {
                                res.render("err",{err:err})
                            } else {
                                conn.query("UPDATE movement set ? WHERE id = ?", [idToChange.objectInit, id],(err,rows)=>{
                                    if (err) {
                                        res.render("err",{err:err})
                                    } else {
                                        res.redirect("/movements-main/pending")
                                    }
                                })
                            }
                        })    
                       } else { res.redirect("/movements-main/pending") }
                    } else {
                        res.render("err",{err:err})
                    }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

movementControls.pending = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM MOVEMENT WHERE TYPE=3 AND STATUS='Pendiente' order by position",(err,rows)=>{
                    if(!err){
                        for(var i=0;i<rows.length;i++){
                            var myDate = new Date(rows[i].registration_date)
                            rows[i].registration_date = myDate.toLocaleTimeString() + " " + myDate.toLocaleDateString()
                        }
                        res.render("pendingPayment",{data:rows})
                    } else { res.render("err",{err:err})}
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
};

movementControls.futureMovements = (req,res) =>{ 
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM MOVEMENT WHERE TYPE=2 AND STATUS='Pendiente' ORDER BY PAYMENT_DATE",(err,rows)=>{
                    if(!err){
                        var dates = []
                        const todayDate = new Date()
                        const proxDate = new Date()
                        proxDate.setDate(proxDate.getDate() + 7)
                        for(var i=0;i<rows.length;i++){
                            var registration_date = new Date(rows[i].registration_date)
                            rows[i].registration_date = registration_date.toLocaleTimeString() + " " + registration_date.toLocaleDateString()
                            var pay_date = new Date(rows[i].payment_date)
                            rows[i].payment_date = pay_date.toLocaleDateString()
                            dates.push({today:todayDate.toLocaleDateString(),
                                end:pay_date.toLocaleDateString(),prox:proxDate.toLocaleDateString()})
                        }
                        res.render("futureMovement",{data:rows,dates:dates})
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
};

movementControls.insertMovementFuture = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                req.body.type=2;
                req.body.status="Pendiente";
                conn.query("INSERT INTO MOVEMENT SET ?",[req.body],(err,rows)=>{
                    if(!err){
                        
                        res.redirect("/movements-main/future")
                    } else { res.render("err",{err:err})}
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
};

movementControls.futureMovementsByPayDay = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM MOVEMENT WHERE TYPE=2 AND STATUS='Pendiente' ORDER BY PAYMENT_DATE",(err,rows)=>{
                    if(!err){
                        const data = []
                        const datesList = []
                       for(var i=0;i<rows.length;i++){
                        var payment_date = new Date(rows[i].payment_date).toLocaleDateString()
                        if(datesList.includes(payment_date)){
                            data[datesList.indexOf(payment_date)].amount = data[datesList.indexOf(payment_date)].amount + rows[i].amount
                        } else {
                            datesList.push(payment_date)
                            data.push({payment_date:payment_date,amount:rows[i].amount})
                        }
                       }
                        res.json(data)
                    } else { res.json(err) }
                })
            } else { res.json(err) }
        })
    } else { res.redirect("/login") }
}

movementControls.changeStatus = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                const data = {status:"Realizado",payment_date:new Date()}
                conn.query("UPDATE MOVEMENT SET ? WHERE ID = ?",[data,req.params.id],(err,rows)=> {
                    if(!err){
                        if(req.params.next=="future"){
                            res.redirect("/movements-main/future")
                        } else {
                            res.redirect("/movements-main/pending")

                        }
                    } else { res.render("err",{err:err}) }
                })
            } else {res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

movementControls.dailySpendMovement = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM MOVEMENT WHERE TYPE=1 ORDER BY REGISTRATION_DATE DESC",(err,rows)=>{
                    if(!err){
                        for(var i=0;i<rows.length;i++){
                            var myDate = new Date(rows[i].registration_date)
                            rows[i].registration_date = myDate.toLocaleTimeString() + " " + myDate.toLocaleDateString()
                        }
                        res.render("dayMovements",{data:rows})
                    } else {res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

movementControls.insertDailySpend = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                req.body.type=1;
                req.body.status="Realizado";
                req.body.payment_date = new Date();
                conn.query("INSERT INTO MOVEMENT SET ?",[req.body],(err,rows)=>{
                    if(!err){
                        res.redirect("/movements-main/daily-spend")
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

movementControls.getMovementFutureTomorroy = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM MOVEMENT WHERE TYPE=2 AND STATUS='Pendiente' ORDER BY PAYMENT_DATE",(err,rows)=>{
                    if(!err){
                        const todayDate = new Date()
                        const proxDate = new Date()
                        const MFtomorrow = []
                        proxDate.setDate(proxDate.getDate() + 1)
                        for(var i=0;i<rows.length;i++){
                            var registration_date = new Date(rows[i].registration_date)
                            rows[i].registration_date = registration_date.toLocaleTimeString() + " " + registration_date.toLocaleDateString()
                            var pay_date = new Date(rows[i].payment_date)
                            rows[i].payment_date = pay_date.toLocaleTimeString() + " " + pay_date.toLocaleDateString()
                            if(pay_date.toLocaleDateString()==proxDate.toLocaleDateString()){
                                MFtomorrow.push(rows[i])
                            }
                            }
                            res.json(MFtomorrow)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })   
    }
}


movementControls.getMovementFutureToday = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM MOVEMENT WHERE TYPE=2 AND STATUS='Pendiente' ORDER BY PAYMENT_DATE",(err,rows)=>{
                    if(!err){
                        const todayDate = new Date()
                        const proxDate = new Date()
                        const MFtoday = []
                        proxDate.setDate(proxDate.getDate() + 1)
                        for(var i=0;i<rows.length;i++){
                            var registration_date = new Date(rows[i].registration_date)
                            rows[i].registration_date = registration_date.toLocaleTimeString() + " " + registration_date.toLocaleDateString()
                            var pay_date = new Date(rows[i].payment_date)
                            rows[i].payment_date = pay_date.toLocaleTimeString() + " " + pay_date.toLocaleDateString()
                            if(pay_date.toLocaleDateString()==todayDate.toLocaleDateString()){
                                MFtoday.push(rows[i])
                            }
                            }
                            res.json(MFtoday)
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })   
    }
}

movementControls.asCarriages = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
            req.getConnection((err,conn)=>{
                if(!err){
                    conn.query("SELECT * FROM CARRIAGE_ASIGNED LEFT JOIN CARRIAGE ON CARRIAGE_ASIGNED.carriage_id = carriage.carriage_id LEFT JOIN TRUCKDRIVERS ON CARRIAGE_ASIGNED.TRUCK_DRIVER_ASIGNED = TRUCKDRIVERS.TRUCK_DRIVER_ID WHERE  CARRIAGE_ASIGNED.status='Pendiente' order by CARRIAGE_ASIGNED.date DESC;",(err,rows)=>{
                        if(!err){
                            var options = {
                                month: "short"
                              };
                            for(var i = 0; i<rows.length;i++){
                                var myDate = new Date(rows[i].date)
                                rows[i].date_added = myDate.getDate()
                                rows[i].date_added_month = myDate.toLocaleDateString("es-AR",options)
                            }
                            res.render("movementAsCarriages",{data:rows})
                        } else { res.render("err",{err:err}) }
                    })
                } else { res.render("err",{err:err}) }
            })
    } else { res.redirect("/login") }
};


// Should create a new cell in the movement table with the id of te ascarriage and a new type for the advanges
movementControls.asCarriagesGiveAdvg= (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                const data = {concept:req.body.concept,type:1,amount:req.body.amount,
                    status:"Realizado",asc_id_advance:req.body.ascarriage_id,payment_date:new Date()}
                conn.query("INSERT INTO MOVEMENT SET ?",[data],(err,rows)=>{
                    if(!err){
                        conn.query("UPDATE CARRIAGE_ASIGNED SET ? WHERE ID = ?",[{advance_received:true},req.body.ascarriage_id],(err,rows)=>{
                            if(!err){
                                res.redirect("/movements-main/ascarriages")
                            } else { res.render("err",{err:err})}
                        })
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
}

movementControls.asCarriagesRemoveAdg = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("UPDATE CARRIAGE_ASIGNED SET ? WHERE ID = ?",[{advance_received:false},req.params.id],(err,rows)=>{
                    if(!err){
                        conn.query("DELETE FROM MOVEMENT WHERE ASC_ID_ADVANCE = ?",[req.params.id],(err,rows)=>{
                            if(!err){
                                res.redirect("/movements-main/ascarriages")
                            } else { res.render("err",{err:err})}
                        })
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    }
}

movementControls.withdrawal = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM MOVEMENT WHERE TYPE=4 order by registration_date desc",(err,rows)=>{
                    if(!err){
                        for(var i=0;i<rows.length;i++){
                            var myDate = new Date(rows[i].registration_date)
                            rows[i].registration_date = myDate.toLocaleTimeString() + " " + myDate.toLocaleDateString()
                        }
                        res.render("withdrawal",{data:rows})
                    } else { res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
};

movementControls.insertWithdrawal = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                const data = {concept:req.body.concept,amount:req.body.amount,type:4,status:"Realizado" ,payment_date:new Date()}
                conn.query("INSERT INTO MOVEMENT SET ? ",[data],(err,rows)=>{
                    if(!err){
                        res.redirect("/movements-main/withdrawal")
                    } else {res.render("err",{err:err})}
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
};

movementControls.countDailyMovemet = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                const today_spends = [];
                const today_date = new Date()
                conn.query("SELECT * FROM MOVEMENT",(err,rows)=>{
                    if(!err){
                        for(var i=0;i<rows.length;i++){
                           if(rows[i].payment_date){
                            var payment_date = new Date(rows[i].payment_date)
                            if(payment_date.toLocaleDateString() == today_date.toLocaleDateString()){
                                today_spends.push(rows[i])
                            }
                           }
                        }
                        res.json(today_spends)
                    } else { res.render("err",{err:err})}
                })
            } else {res.render("err",{err:err})}
        })
    } else { res.redirect("/login") }
}

movementControls.getMovements = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        res.render("allMovement")
    } else { res.redirect("/login") }
}

movementControls.getMovementsData = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM MOVEMENT WHERE status='Realizado'",(err,rows)=>{
                    if(!err){
                        for(var i=0;i<rows.length;i++){
                            var myDate = new Date(rows[i].payment_date)
                            rows[i].day = myDate.getDate()
                            rows[i].month = myDate.getMonth() + 1
                            rows[i].year = myDate.getFullYear()
                        }
                        res.json(rows)
                    } else { res.json(err) }
                })
            } else { res.json(err) }
        })
    } else { res.redirect("/login")  }
}


export default movementControls;

/*
MOVEMENT TYPES
1=MOVIMIENTOS DE GASTOS
2=COMPROMISOS FUTUROS IMPOSTERGABLES
3= PAGOS EN ESPERA
4 = Retiros de propietarios

3 VISTAS-
1- MOVIMIENTOS DIARIOS  ( DONDE SE AGREGAN LOS GASTOS, LOS
 MOVIMIENTOS IMPOSTERGABLES A ESA FECHA Y SE EVALUA EL EXCEDENTE PARA PAGOS PENDIENTES ) 

2- MOVIMIENTOS FUTUROS ( VISUALIZACION DE MOVIMIENTOS PENDIENTES A FUTURO IMPOSTERGABLES Y AÑADIR NUEVOS )

3- MOVIMIENTOS PENDIENTES ( LISTADO Y GENERACION DE MOVIMIENTOS PENDIENTES - lista tipo available )

POSTERIORMENTE ESTILIZAR TODO TIPO DASHBOARD
*/