import mysql from "mysql2"
import dotenv from "dotenv"
import bcrypt from "bcrypt"


dotenv.config()


const pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PWD,
    database: process.env.MYSQL_DATABASE,
}).promise()

export async function createUser(name, pwd) {
    const hash = await bcrypt.hash(pwd, 10)
    if(name !== "" && pwd !== "") {
        await pool.query(`insert into users values('${name}', '${hash}');`)
        return true
    } else {
        return false
    }

}

export async function checkPassword(name, pwd) {
    const result = await pool.query(`select * from users where userName='${name}';`)
    const rows = result[0]
    if (rows.length === 0) {
        return false;
    }


    if(await bcrypt.compare(pwd, rows[0].hash)) {
        return true
    }
    return false
}


export async function fetchFollowers(id) {
    const result = await pool.query(`select followers from users where userName="${id}"`)
    const rows = result[0][0]
    return rows.followers
}


export async function uploadVideo(title, desc, owner, path) {
    const result = await pool.query(`insert into videos (title, description, owner, url) values ("${title}", "${desc}", "${owner}", "${path}")`)
    return result
}

export async function fetchVideos() {
    const result = await pool.query(`select * from videos`)
    const data = result[0]

    return data
}

export async function getVideoById(vidId) {
    const result = await pool.query(`select * from videos where vidId=${vidId}`)
    const data = result[0][0]
    return data
}

export async function getVideosOfOwner(owner) {
    const result = await pool.query(`select * from videos where owner="${owner}"`)
    const data = result[0]

    return data
}

export async function updateVideoDetails(id, newTitle, newDesc) {
    const result = await pool.query(`update videos set title="${newTitle}", description="${newDesc}" where vidId=${id}`)
}

export async function deleteVideoAndReturnURL(id) {
    const fileDirQuery = await pool.query(`select url from videos where vidId=${id}`)
    const result = await pool.query(`delete from videos where vidId=${id}`)
    return fileDirQuery[0][0]
}

export async function removeLike(vidId, uId) {
    const res = await pool.query(`delete from likes where vidId=${vidId} and userName="${uId}"`)
}

export async function addLike(vidId, uId) {
    try {
        const res = await pool.query(`insert into likes values(${vidId}, "${uId}")`)
    } catch (e) {
        return -1
    }
}

export async function fetchLikes(vidId) {
    const response = await pool.query(`select * from likes where vidId=${vidId}`)
    const data = response[0]

    let likes = 0
    for (let i = 0; i < data.length; i++) {
        likes++
    }
    return likes
}

export async function hasLiked(vidId, uId) {
    const response = await pool.query(`select * from likes where userName="${uId}" and vidId=${vidId}`)
    const data = response[0]
    if (data.length === 0) {
        return false
    }
    return true

}

hasLiked(2, "sriram")