const token = localStorage.getItem("authToken")
const logout_button = document.getElementById("log_out")

const fileUpload = document.getElementById("video")
const fileUploadLabel = document.getElementById("video_label")
const fileUploadButton = document.getElementById("video_button")
const videoGrid = document.getElementById("videos_container")

const dialogBox = document.getElementById("change_dialog")
const closeDialog = document.getElementById("close_dialog")
const submitDialog  = document.getElementById("submit_dialog")
const title = document.getElementById("title_box_dialog")
const desc = document.getElementById("desc_box_dialog")
const deleteDialog = document.getElementById("delete_dialog")
const deleteConfirmButton = document.getElementById("delete_confirm_button")
const deleteCloseButton = document.getElementById("delete_close_button")

let change_btn
let delete_btn


window.addEventListener("load", () => {
    localStorage.removeItem("mod_item")
})

fileUploadButton.style = "display: none;"

let currentUserData = null;

closeDialog.addEventListener("click", () => {
    dialogBox.close()
})

deleteCloseButton.addEventListener("click", () => {
    deleteDialog.close()
})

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

const getVideos = async () => {
    const response = await fetch("http://localhost:8000/api/uploaded-videos", {
        headers: {
            "Authorization": `Bearer ${token}`
        },
        method: "GET",
    })

    const data = await response.json()
    return data
}

async function initDashboard() {
    if (!token) {
        window.location.replace("../login/login.html")
    }
    
    else {
        let videos
        try {
            const data = await getData()
            const p = document.createElement("p")
            p.innerText = `Welcome, ${data.userName}, with ${data.followers} followers`
            document.body.append(p)


            videos = await getVideos(data.userName)

        } catch (e) {
            console.error("Server Fetch Error", e)
        }
        try {
            for (let i = 0; i < videos.length; i++) {
                let video_card = document.createElement("div")
                video_card.className = "video_card"
                const video = videos[i]

                let date_modified = video.uploaded_at.split('-')
                date_modified[2] = date_modified[2][0] + date_modified[2][1]

                let date_string = ""
                for (let i = 0; i < date_modified.length; i++) {
                    date_string += date_modified[date_modified.length - i - 1]
                    if(i != date_modified.length - 1) {
                        date_string += "/"
                    }
                }

                const title = document.createElement("p")
                const desc = document.createElement("p")
                const date = document.createElement("p")

                change_btn = document.createElement("div")
                delete_btn = document.createElement("div")

                const operations_container = document.createElement("div")

                title.className = "video_title"
                title.innerText = video.title

                desc.className = "video_desc"
                desc.innerText = video.description

                date.className = "video_date"
                date.innerText = date_string
                
                change_btn.className = "change"
                delete_btn.className = "delete"

                change_btn.id = "change_btn"
                delete_btn.id = "delete_btn"

                change_btn.innerText = "Change"
                delete_btn.innerText = "Delete"

                change_btn.addEventListener("click", (event) => {
                    localStorage.setItem("mod_item", video.vidId)
                    dialogBox.showModal()
                })

                delete_btn.addEventListener("click", () => {
                    localStorage.setItem("mod_item", video.vidId)
                    deleteDialog.showModal()
                })

                operations_container.className = "operations_container"
                operations_container.appendChild(change_btn)
                operations_container.appendChild(delete_btn)

                video_card.appendChild(title)
                video_card.appendChild(desc)
                video_card.appendChild(date)
                video_card.appendChild(operations_container)
                

                videoGrid.appendChild(video_card)
            }
        }
        catch (e) {
            console.error("UI Rendering Error: ", e);
        }
    }
}


await initDashboard()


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

// submit changes
submitDialog.addEventListener("click", async () => {
    const newTitle = title.value
    const newDesc = desc.value
    const vidId = localStorage.getItem("mod_item")

    const response = await fetch(`http://localhost:8000/api/update-video/${vidId}`, {
        headers: {
            "Authorization": `Bearer ${token}`,
            'Content-Type': 'application/json'
        }, 
        method: "PATCH",
        body: JSON.stringify({
            title: newTitle,
            desc: newDesc
        })
    })

    window.location.reload()
})

deleteConfirmButton.addEventListener("click", async () => {
    const vidId = localStorage.getItem("mod_item")
    await deleteVideo(vidId)
    window.location.reload()
    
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


async function deleteVideo(vidId) {
    const response = await fetch(`http://localhost:8000/api/delete-video/${vidId}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        },
        method: "DELETE"
    })

    const data = response.json()
    console.log(data)
}