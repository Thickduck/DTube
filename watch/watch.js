const token = localStorage.getItem("authToken")

const videoPlayer = document.getElementById("video_player")
const videoTitle = document.getElementById("video_title")
const videoDesc = document.getElementById("video_desc")
const videoOwner = document.getElementById("video_owner")
const dataContainer = document.getElementById("data_container")
const line1 = document.getElementById("line1")

const queryString = window.location.search
const urlParams = new URLSearchParams(queryString)
const videoId = urlParams.get("id")


if (!token) {
    window.location.replace("../login/login.html")
}

async function getMetaData(vidId) {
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