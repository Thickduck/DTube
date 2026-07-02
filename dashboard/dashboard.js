const token = localStorage.getItem("authToken")
const logout_button = document.getElementById("logout")

const fileUpload = document.getElementById("video")
const fileUploadLabel = document.getElementById("video_label")
const fileUploadButton = document.getElementById("video_button")
const videoGrid = document.getElementById("feed_container")

fileUploadButton.style = "display: none;"

let currentUserData = null;

// note to self: the request object must follow a strict set of rules
const getData = async () => {

    if (currentUserData) return currentUserData

    const response = await fetch("http://localhost:8000/api/profile", {
        method: "GET", 
        headers: {
            "Content-Type": "application/json",
            "Authorization" : `Bearer ${token}`
        }
    })

    return await response.json()
}

async function initDashboard() {
    if (!token) {
        window.location.replace("../login/login.html")
    }

    else {
        try {
            const data = await getData()
            const p = document.createElement("p")
            p.innerText = `Welcome, ${data.userName}, with ${data.followers} followers`
            document.body.append(p)


        } catch (e) {
            console.error("Invalid token format", e);
            localStorage.removeItem("authToken");
            window.location.replace("../login/login.html");
        }
    }
}


initDashboard()

// log out 
logout_button.addEventListener("click", (event) => {
    localStorage.removeItem("authToken")
    window.location.replace("../login/login.html")
})


// upload button
fileUpload.addEventListener("change", (event) => {
    if (event.target.files.length > 0) {
        const videoTitle = event.target.files[0].name;
        fileUploadLabel.textContent = videoTitle
        fileUploadButton.style = "display: revert;"
    } else {
        fileUploadButton.style = "display: none;"
        fileUpload.textContent = "Upload a Video"
    }
})

// upload video
fileUploadButton.addEventListener("click", async (event) => {
    event.preventDefault(); 

    const title = document.getElementById("video_title").value
    const desc = document.getElementById("video_desc").value

    const data = await getData()
    const owner = data.userName

    console.log(title, desc, owner)
    
    if (fileUpload.files && fileUpload.files.length > 0) {
        fileUploadButton.disabled = true;
        fileUploadButton.textContent = "Uploading...";
        
        await sendVideo(title, desc, owner);
        
        fileUploadButton.disabled = false;
        fileUploadButton.textContent = "Upload";
    }
})


const sendVideo = async (title, desc, owner) => { 
    const file = fileUpload.files[0]
    const formData = new FormData()

    console.log(token)
    formData.append("videoFile", file)

    formData.append("title", title)
    formData.append("desc", desc)
    formData.append("owner", owner)


    try {
        const response = await fetch("http://localhost:8000/api/video-upload", {
            headers: {
                "Authorization" : `Bearer ${token}`
            },
            method: "POST",
            body: formData
        })
        
        const data = await response.json()
        console.log(data)

    } catch(e) {
        console.log("you have an error you dumbfuck", e)
    }

}
