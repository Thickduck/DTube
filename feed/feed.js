const videoGrid = document.getElementById("feed_container")
const logOut = document.getElementById("log_out")

const token = localStorage.getItem("authToken")


if (!token) {
    window.location.replace("../login/login.html")
}

logOut.addEventListener("click", () => {
    localStorage.removeItem("authToken")
    window.location.href = "../login/login.html"

})


async function initFeed() {
    try {

        const response = await fetch("http://localhost:8000/api/feed", {
            headers: {
                "Authorization" : `Bearer ${token}`
            },
            method: "GET",
        })
    
        const data = await response.json()
        for(let i = 0; i < data.videos.length; i++) {
            const videoCard = document.createElement("div")
            videoCard.className = "video_card"
            
            videoCard.addEventListener("click", () => {
                window.location.href = `../watch/watch.html?id=${data.videos[i].vidId}`
            })

            const title = document.createElement("p")
            const desc = document.createElement("p")
    
            title.className = "video_title"
            desc.className = "video_desc"
    
            title.innerText = data.videos[i].title
            desc.innerText = data.videos[i].description
            videoCard.appendChild(title)
            videoCard.appendChild(desc)
    
            videoGrid.append(videoCard)
        }
    } catch (e) {
        console.log("Error: ", e)
        window.location.replace("../login/login.html")
    }

}

initFeed()