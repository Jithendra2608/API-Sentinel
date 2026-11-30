function errorHandler(err, req, res, next){
    console.error("❌ Error:",err);
    //prisma error : Rcord to update/delete was not found
    if (err.code === 'P2025'){
        return res.status(404).json({message : "Resource not found",});
    }
    // Prisma error: Unique constraint violation
    if(err.code === "P2002"){
        return res.status(409).json({message : "Duplicate record already exists",});
    }
    // Prisma error: Invalid UUID format or foreign key constraint failed
    if(err.code === "P2023" || err.code === "P2003"){
        return res.status(400).json({message : "Invalid reference ID or input format",});
    }
    const statusCode = err.statusCode || err.status || 500;
    res.status(statusCode).json({message : err.message || "Internal server error",});
}

export default errorHandler;