// Frontend Handler

const button_create = document.getElementById("submit_create")
const button_login = document.getElementById("submit_login")
const uid_create = document.getElementById("uid_create")
const upwd_create = document.getElementById("upwd_create")

const uid_login = document.getElementById("uid_login")
const upwd_login = document.getElementById("upwd_login")

if (button_create) {
    button_create.addEventListener("click", (event) => {
    event.preventDefault()
    const res = createUser(uid_create.value, upwd_create.value)
    if(!res) {
        const p = document.createElement("p")
        p.innerText = "Username or Password must not be empty strings!"
        p.className = "login_message"
        document.body.append(p)
    }
})}

if (button_login) {
    button_login.addEventListener("click", (event) => {
    event.preventDefault()
    login(uid_login.value, upwd_login.value)
})
}

export const createUser = async (id, pwd) => {
    const response = await fetch("http://localhost:8000/create", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ id: id, pwd: pwd })
    })

    const data = await response.json()
    if (data.created) {
        console.log("Created Account Successfully!")
    }
}


export const login = async (id, pwd) => {
    const response = await fetch("http://localhost:8000/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ id: id, pwd: pwd})
    })
    
    const data = await response.json()
    console.log(data)
    if(data.login) {
        localStorage.setItem("authToken", data.token)
        window.location.href = "../dashboard/dashboard.html"
    }
    else {
        const p = document.createElement("p")
        p.className = "login_message"

        document.querySelectorAll(".login_message").forEach((el) => { el.remove() })

        p.innerText = "Invalid!"
        document.body.append(p)
    }
}