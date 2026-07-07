// Backend Handler

import express from "express";
import cors from "cors";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import multer from "multer"
import path from "path"
import fs from "fs"

import  { checkPassword, createUser, deleteVideo, fetchFollowers, updateVideoDetails, uploadVideo, fetchVideos, getVideoById, getVideosOfOwner } from "./database.js"
import { authMiddleware } from "./middleware/middleware.js"

const app = express()

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PATCH", "DELETE","OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use("/uploads", express.static('uploads'))

app.use(express.json())


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/videos/")
    },

    filename: (req, file, cb) => {
        const fileName = Date.now() + '-' + Math.round(Math.random() * 1E9)
        const fileExtension = path.extname(file.originalname)
        cb(null, fileName + fileExtension)
    }
})

const upload = multer({
    storage: storage,
})


app.post("/create", async (req, res) => {
    try {
        const result = await createUser(req.body.id, req.body.pwd)
        if (!result) {
            res.json({ created: false })
            return
        }
        res.json({ created: true })
    }
    catch {
        res.json({ created: false })
    }
})


app.post("/login", async (req, res) => {

    if(await checkPassword(req.body.id, req.body.pwd)) {
        const payload = { userName: req.body.id }
        const token = jwt.sign(payload, process.env.JWT_KEY, { expiresIn: "1h" })
        
        res.json({ login: true, token: token })
        return
    }
    res.json({ login: false })
    
})



app.post("/api/video-upload", authMiddleware, upload.single("videoFile"), async (req, res) => {
    const sendData = await uploadVideo(req.body.title, req.body.desc, req.body.owner, req.file.path)
    res.json({ uploaded: true })
})


app.get("/api/feed", authMiddleware, async (req, res) => {
    const data = await fetchVideos()
    res.json({ videos: data })
})

app.get("/api/uploaded-videos", authMiddleware, async (req, res) => {
    const userName = req.user.userName
    const data = await getVideosOfOwner(userName)

    console.log(data)
    res.json(data)
})


app.get("/api/profile", authMiddleware, async (req, res) => {
    console.log("User Verified! ", req.user)
    const followers = await fetchFollowers(req.user.userName)
    req.user.followers = followers
    res.json(req.user)
})  


app.get("/api/video-data/:vidId", authMiddleware, async (req, res) => {
    const videoId = req.params.vidId
    const video = await getVideoById(videoId)

    console.log(video)
    res.json(video)
})


app.get("/api/stream/:vidId", authMiddleware, async (req, res) => {
    const vidId = req.params.vidId
    const video = await getVideoById(vidId)

    if(!video || !video.url) {
        res.status(404).json({ error: "Video not found" })
    }

    const videoPath = path.resolve(video.url)

    if(!fs.existsSync(videoPath)) {
        res.status(404).json({ error: "Video not found in server" })
    }

    const fileSize = fs.statSync(videoPath).size

    res.writeHead(206, {
        "Content-Length": fileSize,
        "Content-Type": "video/mp4",
        "Accept-Ranges": "bytes"
    })

    const videoStream = fs.createReadStream(videoPath)
    videoStream.pipe(res)

})


app.patch("/api/update-video/:id", authMiddleware, (req, res) => {
    try {
        const vidId = req.params.id
        updateVideoDetails(vidId, req.body.title, req.body.desc)
        console.log("Updated")
        res.json({ success: true })
    } catch (e) {
        console.log("Error ", e)
        res.json({ success: false })
    }
})

app.delete("/api/delete-video/:id", async (req, res) => {
    const vidId = req.params.id
    try {
        const fileDir = deleteVideo(vidId).url
        await fs.unlink("." + fileDir)
        res.json({ success: true })
    } catch(e) {
        console.log(e)
        res.json({ success: false })
    }
})


app.listen(8000, () => { console.log("Server running on 8000") })