const jwt = require('jsonwebtoken');

const verifyRole = async (req,res,next)=>{
    const role = req.cookies.loginToken;
     if(!role){
    return res.status(404).json({
        message:"Session Expired LoginIn again"
    })
 }

 try {
    const validateRole = jwt.verify(role, process.env.JWT_SECRETE_KEY);
    req.user = validateRole;
    const verifyAdmin = req.user.role;
    if (verifyAdmin !== "admin"){
        return res.status(404).json({
            message:'only Admin can add Product '
        })
    }
   next();
 } catch (error) {
    res.status(500).json({
      message: "failed to verify token ",
      error: error.message,
    });
 }
    
}
module.exports=verifyRole;