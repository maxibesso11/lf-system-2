import cookieSession from "./cookies.js"
const carriageControls = {}

carriageControls.get = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM CARRIAGE LEFT JOIN CLIENT ON CARRIAGE.CLIENT_OWNER_ID = CLIENT.ID ORDER BY CARRIAGE_NAME",(err,rows)=>{
                    if(!err){
                        res.json(rows)
                    } else {  res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
};

carriageControls.create = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                const data = req.body
                conn.query("INSERT INTO CARRIAGE SET ?",[data],(err,rows)=>{
                    if(!err){
                        res.redirect("/carriage")
                    } else {  res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
};

carriageControls.delete = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                const id = req.params.id
                conn.query("DELETE FROM CARRIAGE WHERE CARRIAGE_ID = ?",[id],(err,rows)=>{
                    if(!err){
                        res.redirect("/carriage")
                    } else {  res.render("err",{err:err}) }
                })
            } else { res.render("err",{err:err}) }
        })
    } else { res.redirect("/login") }
};

carriageControls.update = (req,res) => {
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                const data = req.body;
                const id  = req.params.id;
                conn.query("UPDATE CARRIAGE SET ? WHERE CARRIAGE_ID = ?",[data,id],(err,rows)=>{
                    if(!err){
                        res.redirect("/carriage")
                    } else {  res.render("err",{err:err}) }
                })
            } else {  res.render("err",{err:err}) }
        })
    }
 }



export default carriageControls;