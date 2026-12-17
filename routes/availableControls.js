import cookieSession from "./cookies.js";

const avControls = {};

const getLastPosition = ((customers)=>{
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
});

const getId = ((customers,myId)=>{
    var myPositionInit = 0
    var MyElementIndex = 0
    var idToChange = 0
    var positionEnd = 0
    var objectInit = {}
    var objectEnd = {}
    for(var i = 0;i<customers.length;i++){
        if(myId==customers[i].AVAILABLE_ID){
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
        idToChange = customers[MyElementIndex-1].AVAILABLE_ID;
        
        return {idToChange:idToChange,objectEnd:objectEnd,objectInit:objectInit,RequiredMove:true}
    } else {
        idToChange = 1
        return {id:idToChange,posEnd:positionEnd,posInit:myPositionInit,RequiredMove:false}     
    }
    
});

const SeparePlace = (rows) => {
    const HuincaList = [];
    const CtesList = [];
    for(var i=0;i<rows.length;i++){
        if(rows[i].place = "Huinca"){
            HuincaList.push(rows[i])
        } else {
            CtesList.push(rows[i])
        }
    }
    return {HuincaList:HuincaList,CtesList:CtesList}
}





avControls.save = (req,res)=>{
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((err,conn)=>{
            if(!err){
                conn.query("SELECT * FROM available",(err,customers)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        const last_avaible = getLastPosition(customers);
                        req.body.position = last_avaible
                        req.body.place = "default"

                        req.body.available_for = "Larga Distancia"
                        conn.query("INSERT INTO available set ?",[req.body],(err,rows)=>{
                            if(err){
                                res.render("err",{err:err})
                            } else {
                                res.redirect("/available")
                            }  
                        }) 
                    }
                })
            } else {
                res.redirect("/panel")
            }
        })
    }  else { res.redirect("/login") }
};

avControls.delete = (req,res) =>{
    if(cookieSession.verifyCookie(req,1)){
        req.getConnection((conn_err,conn)=>{
            if(conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("DELETE FROM available WHERE available_id = ?",[req.params.id],(err,rows)=>{
                    if(err){
                        res.render("err",{err:err})
                    } else {
                        res.redirect("/available")
                    }
                }
            )
            }
        })
    } else { res.redirect("/login") }
};



avControls.update = (req, res) => {
        if(cookieSession.verifyCookie(req,1)){
            const id  =  req.params.id;
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("SELECT * from available",(err,customers)=>{
                    if(!err){
                        const idToChange = getId(customers,id)
                        const myPosition = idToChange.position;
                        customers[idToChange.pos].position = myPosition;
                        const newData = customers[idToChange.pos]
                        conn.query("UPDATE available set ? WHERE available_id = ?", [newData, idToChange.id],(err,rows)=>{
                            if (err) {
                                res.json(err)
                            } else {
                                conn.query("UPDATE available set ? WHERE available_id = ?", [{position:(myPosition-1)}, id],(err,rows)=>{
                                    if (err) {
                                        res.render("err",{err:err})
                                    } else {
                                        res.redirect("/available")
                                    }
                                })
                            }
                        })    
                    } else {
                        res.render("err",{err:err})
                    }
                })
            }
        }
        )
        }
      }






avControls.update2 = (req,res)=>{
    if(cookieSession.verifyCookie(req,1)){
        const myId  =  req.params.id;
    const av_list = req.params.av_list;

    req.getConnection((err,conn)=>{
        if(!err){
            conn.query("SELECT * FROM AVAILABLE WHERE AV_LIST = ? ORDER BY POSITION",[av_list],(err,rows)=>{
                if(!err){
                    const DataToChange = getId(rows,myId)
                    if(DataToChange.RequiredMove){
                        conn.query("UPDATE available set ? WHERE AVAILABLE_ID = ?;",[DataToChange.objectInit,myId],(err,rows)=>{
                            if(!err){
                                conn.query("UPDATE available set ? WHERE AVAILABLE_ID = ?;",[DataToChange.objectEnd,DataToChange.idToChange],(err,rows)=>{
                                    if(!err){
                                        res.redirect("/available")
                                    } else {
                                        res.render("err",{err:err})
                                    }
                                })
                            } else {
                                res.render("err",{err:err})
                            }
                        })
                    } else {
                        res.redirect("/available")
                    }
                } else {
                    res.render("err",{err:err})
                }
            })
        } else {
            res.render("err",{err:err})
        }
    })
    } else { res.redirect("/login") }
}

avControls.newPositions = (rows,element_id,np) => {
    var positions_list = []
    var elements_pre_order = []
    var element = {}
    var query = "UPDATE `available` SET `position` = CASE"
    var idListStr = "("
    for(var i=0;i<rows.length;i++){
        if(element_id==rows[i].AVAILABLE_ID){
            element = rows[i]
            var element_pos = i
        } else {
            elements_pre_order.push({element:rows[i].AVAILABLE_ID,index:i,initial_pos:rows[i].position})
        }
        positions_list.push(rows[i].position)
    }

    elements_pre_order.splice(np,0,{element:element.AVAILABLE_ID,index:np,initial_pos:element.position})



    for(var i=0;i<elements_pre_order.length;i++){
        elements_pre_order[i].initial_pos = positions_list[i]
        
    }
    for(var i=0;i<elements_pre_order.length;i++){
        query += " WHEN AVAILABLE_ID =" + elements_pre_order[i].element + " THEN " + elements_pre_order[i].initial_pos
        if(i<elements_pre_order.length-1){
            idListStr += elements_pre_order[i].element + ","
        } else {
            idListStr += elements_pre_order[i].element + ""
        }
    }
    idListStr += ")"

    query += " ELSE `position` END WHERE AVAILABLE_ID in " + idListStr

    return query
}

avControls.changePosition = (req,res) => {
     if(cookieSession.verifyCookie(req,1)){
        const AVAILABLE_ID = req.params.id;
        const LIST_ID  = req.params.av_list;
        const NEW_POSITION = req.body.new_position - 1;
        var element = {}
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("SELECT * from available WHERE AV_LIST = ? ORDER BY position ",LIST_ID,(err,rows)=>{
                    if(!err){
                      
                        const newPositions = avControls.newPositions(rows,AVAILABLE_ID,NEW_POSITION)

                        conn.query(newPositions,(err,rows)=>{
                            if(!err){
                                res.redirect("/available")
                            } else {
                                res.render("err",{err:err})
                            }
                        })
                       
                    } else {
                        res.render("err",{err:err})
                    }
                })
            }
        }
        )
        }    
}

avControls.addExtraNote = (req,res) => {
     if(cookieSession.verifyCookie(req,1)){
        const AVAILABLE_ID = req.params.id;
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("UPDATE available set ? WHERE AVAILABLE_ID = ?;",[req.body,AVAILABLE_ID],(err,rows)=>{
                    if(!err){
                        res.redirect("/available")
                    } else {
                        res.render("err",{err:err})
                    }
                })
            }
        }
        )
        }    
}
avControls.RemoveExtraNote = (req,res) => {
     if(cookieSession.verifyCookie(req,1)){
        const AVAILABLE_ID = req.params.id;
        req.getConnection((conn_err,conn)=>{
            if (conn_err){
                res.render("err",{err:conn_err})
            } else {
                conn.query("UPDATE available set ? WHERE AVAILABLE_ID = ?;",[{EXTRA_NOTE:null},AVAILABLE_ID],(err,rows)=>{
                    if(!err){
                        res.redirect("/available")
                    } else {
                        res.render("err",{err:err})
                    }
                })
            }
        }
        )
        }    
}



export default avControls;

/*
<% var ActualListName = "" %>
          <% if (lists) { %> <% for(var i = 0; i < lists.length; i++) { %>
            <% if(lists[i].list_name == ActualListName) { %>
                <% for(var j=0;j<lists[i].content.length;j++){ %>
                  <p><%= lists[i].content[j].full_name%></p>
                <% } %>
            <% } else { ActualListName = lists[i].list_name %>
                <h1> <%= ActualListName %> <% i = i-1 %> </h1>
            <%  } %>
        <% } %> <% } %>



         <% if (lists) { %> <% for(var i = 0; i < lists.length; i++) { %>
            <h1><%=lists[i].list_name%></h1>
            <%for(var j=0;j<lists[i].content.length;j++){%>
              <h5><%=lists[i].content[j].full_name%></h5>
            <% } %>
        <% } %> <% } %>
        

*/