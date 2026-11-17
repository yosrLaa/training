import express from "express";
import cors from "cors";
import dotenv from "dotenv"

dotenv.config();

const app =express();

const PORT = Number(process.env.PORT) || 5000 ;

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// Welcome route

app.get("/", (_req,res)=>{
    res.status(200).json({
        message: "Welcome to Booking Management API"
    });
});

// Health check route

app.get("/api/health",(_req,res)=>{
    res.status(200).json({
        status:"OK",
        message:"Booking API is running"
    });

});

//start server

app.listen(PORT,()=>{
    console.log(`Server running on http://localhost:${PORT}`)
});