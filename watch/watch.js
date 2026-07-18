const token = localStorage.getItem("authToken")

const videoPlayer = document.getElementById("video_player")
const videoTitle = document.getElementById("video_title")
const videoDesc = document.getElementById("video_desc")
const videoOwner = document.getElementById("video_owner")
const dataContainer = document.getElementById("data_container")
const line1 = document.getElementById("line1")

const likeButton = document.getElementById("like")
const likeSVG = document.getElementById("like_svg")
const likeContainer = document.getElementById("like_container")
const dislikeButton = document.getElementById("dislike")
const dislikeContainer = document.getElementById("dislike_container")



const queryString = window.location.search
const urlParams = new URLSearchParams(queryString)
const videoId = urlParams.get("id")


const payload = token.split(".")[1]
const decodedText = atob(payload)
const uId = JSON.parse(decodedText).userName

if (!token) {
    window.location.replace("../login/login.html")
}

likeButton.addEventListener("click", async () => {

    console.log(uId)
    const response = await fetch(`http://localhost:8000/api/add-like/${videoId}/${uId}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }, 
        method: "POST"
    })
})

dislikeButton.addEventListener("click", async () => {
    console.log("Disliked the video")
})

async function getMetaData(vidId) {
    const likes_resp = await fetch(`http://localhost:8000/api/fetch-likes/${vidId}`, {
        headers: {
            "Authorization" : `Bearer ${token}`
        },
        method: "GET"
    })
    
    const likes = await likes_resp.json()

    const hasLiked_resp = await fetch(`http://localhost:8000/api/has-liked/${vidId}/${uId}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }, 
        method: "GET"
    })

    const hasLiked = await hasLiked_resp.json()
    console.log(hasLiked)
    if (hasLiked.hasLiked) {
        likeSVG.style = "fill: black;"
    }

    const like_count = document.createElement("p")
    like_count.innerText = likes.likes
    likeContainer.appendChild(like_count)

    const response = await fetch(`http://localhost:8000/api/video-data/${vidId}`, {
        headers: {
            "Authorization" : `Bearer ${token}`
        },
        method: "GET"
    })

    const metadata = await response.json()

    dataContainer.style.width = (videoPlayer.clientWidth - 5).toString() + "px"
    line1.style.width = (videoPlayer.clientWidth).toString() + "px"

    videoTitle.innerText = metadata.title
    videoDesc.innerText = metadata.description
    videoOwner.innerText = "Video By: " + metadata.owner
}

async function getVideo(vidId) {
    const response = await fetch(`http://localhost:8000/api/stream/${vidId}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        },
        method: "GET",
    })

    const data = await response.blob()
    const localUrl = URL.createObjectURL(data)

    videoPlayer.src = localUrl
    
}

async function initVideo() {

    try {
        getMetaData(videoId)
        getVideo(videoId)
    } 
    catch (e) {
        console.log(e)
        window.location.replace("../login/login.html")
    }
}

initVideo()