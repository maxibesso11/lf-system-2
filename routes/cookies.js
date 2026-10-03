import * as crypto from "crypto";

const cookieSession = {};

const createPosition = () => {
    var positionList = [0,1,2,3,5,6,7,8,9]
    var position = positionList[Math.floor(Math.random()*positionList.length)];
    return position
}

cookieSession.createCookie = (access) => {
    var accessToken = crypto.randomBytes(10).toString('hex');
    var accessList = accessToken.split("");
    var accessTokenStr = ""
    const position = createPosition()
    accessList[4] = createPosition();
    accessList[accessList[4]] = access;
    for(var i=0;i<accessList.length;i++){
        accessTokenStr += accessList[i]
    }
    return accessTokenStr
}

cookieSession.verifyCookie = (req,accessLevelRequired) => {
    const accessToken = req.cookies.access 
   try {
    const accessList =  accessToken.split("");
    const accessPosition = Number(accessList[4])
    var accessLevel = accessList[accessPosition]
   } catch (err) { var accessLevel = 0 }
    if(accessLevelRequired<=accessLevel){
        return true
    } else {
        return false
    }
}

cookieSession.getCookieAccess = (req) => {
    const accessToken = req.cookies.access
   try{
    const accessList =  accessToken.split("");
    const accessPosition = Number(accessList[4])
    const accessLevel = accessList[accessPosition]
    return accessLevel   
   } catch(err){
    return 0
   }
}


export default cookieSession;


/*
     */