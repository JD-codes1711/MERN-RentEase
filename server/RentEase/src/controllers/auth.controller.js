const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const getCookieOptions = () => ({
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000
});

const getClearCookieOptions = () => {
    const options = getCookieOptions();
    delete options.maxAge;
    return options;
};

const normalizeRole = (role = "tenant") => {
    if (role === "landlord") return "owner";
    return role;
};

const toClientUser = (user) => ({
    id: user._id,
    username: user.username,
    name: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role === "owner" ? "landlord" : user.role,
    backendRole: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
});

const registerUser = async (req,res)=>{
    try{
        const {username, email, phone, password, role} = req.body;
        const resolvedUsername = username || req.body.name;
        const resolvedRole = normalizeRole(role);
        
        const isUserExist = await userModel.findOne({
            $or: [{email},{phone}]
        })

        if(isUserExist){
            return res.status(400).json({
                message: "User already exist"
            })
        }

        const hashPass = await bcrypt.hash(password,10);

        const user = await userModel.create({
            username: resolvedUsername,
            email,
            phone,
            password: hashPass,
            role: resolvedRole
        });

        const token = jwt.sign({
            id: user._id
        }, process.env.JWT_SECRET, {
            expiresIn: "1d"
        });
        res.cookie("token", token, getCookieOptions());

        return res.status(201).json({
            message: "User registered successfully",
            user: toClientUser(user),
            token
        })

    }catch(err){
        return res.status(500).json({
            message: "Error in user registration",
            error: err.message
        });
    }
}

async function loginUser(req,res){
    try{
        const {email,phone,password, role} = req.body;
        const requestedRole = normalizeRole(role);
        const user = await userModel.findOne({
            $or: [{email}, {phone}]
        })
        if(!user){
            return res.status(404).json({
                message: "User Not found"
            })
        }
        const decodePass = await bcrypt.compare(password, user.password);
        if(!decodePass){
            return res.status(401).json({
                message: "Incorrect Password"
            })
        }
        if(role && user.role !== requestedRole){
            return res.status(403).json({
                message: `Please login as ${user.role === "owner" ? "Landlord" : "Tenant"}`
            })
        }
        const token = jwt.sign({
            id: user._id
        }, process.env.JWT_SECRET,{expiresIn:"1d"});
        res.cookie("token", token, getCookieOptions());

        return res.status(200).json({
            message: "User logged in successfully",
            user: toClientUser(user),
            token
        })
    }
    catch(err){
        return res.status(500).json({
            message: "Error in user login",
            error: err.message
        });
    }
}

async function logoutUser(req,res){
    try{
        res.clearCookie("token", getClearCookieOptions());
        return res.status(200).json({
            message: "User logged out successfully"
        });
    }
    catch(err){
        return res.status(500).json({
            message: "Error in user logout",
            error: err.message
        });
    }
}

async function getCurrentUser(req,res){
    return res.status(200).json({
        message: "Session restored",
        user: toClientUser(req.user)
    });
}

module.exports = {registerUser, loginUser, logoutUser, getCurrentUser};
