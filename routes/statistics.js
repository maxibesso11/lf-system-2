import cookieSession from "./cookies.js";

const statisticsControls = {}

statisticsControls.main = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        res.render("statistics")
    } else { res.redirect("/login") }
}
statisticsControls.carriages = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM CARRIAGE_ASIGNED  WHERE STATUS='Finalizada'",(err,rows)=>{
                    if(!err){
                        for(var i=0;i<rows.length;i++){
                            var date = new Date(rows[i].date)
                            rows[i].date = date.toLocaleDateString()
                            rows[i].day = date.getDate()
                            rows[i].month = date.getMonth()
                            rows[i].year = date.getFullYear()
                        }
                        res.json(rows)
                    } else { res.json(err) }
                })
            } else { res.json(err) }
        })
    } else { res.json({access:false}) }
}

statisticsControls.client = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM CARRIAGE_ASIGNED LEFT JOIN CARRIAGE ON CARRIAGE_ASIGNED.carriage_id = carriage.carriage_id LEFT JOIN CLIENT ON CARRIAGE.CLIENT_OWNER_ID = CLIENT.ID WHERE STATUS='Finalizada'",(err,rows)=>{
                    if(!err){
                        for(var i=0;i<rows.length;i++){
                            var date = new Date(rows[i].date)
                            rows[i].date = date.toLocaleDateString()
                            rows[i].day = date.getDate()
                            rows[i].month = date.getMonth()
                            rows[i].year = date.getFullYear()
                        }
                        res.json(rows)
                    } else { res.json(err) }
                })
            } else { res.json(err) }
        })
    } else { res.json({access:false}) }
}

statisticsControls.sucursal = (req,res) => {
    if(cookieSession.verifyCookie(req,2)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM CARRIAGE_ASIGNED  WHERE STATUS='Finalizada'",(err,rows)=>{
                    if(!err){
                        for(var i=0;i<rows.length;i++){
                            var date = new Date(rows[i].date)
                            rows[i].date = date.toLocaleDateString()
                            rows[i].day = date.getDate()
                            rows[i].month = date.getMonth()
                            rows[i].year = date.getFullYear()
                        }
                        res.json(rows)
                    } else { res.json(err) }
                })
            } else { res.json(err) }
        })
    } else { res.json({access:false}) }

}


export default statisticsControls;