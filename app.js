const cl = console.log

const postContainer = document.getElementById("postContainer")
const blogForm = document.getElementById("blogForm")
const titleCntrl = document.getElementById("blogTitle")
const contentCntrl = document.getElementById("blogContent")
const userIdCntrl = document.getElementById("userId")
const addPostBtn = document.getElementById("addPostBtn")
const updatePostBtn = document.getElementById("updatePostBtn")
const loader = document.getElementById("loader")

let BASE_URL = `https://playerblog-default-rtdb.firebaseio.com`;
let POST_URL = `${BASE_URL}/player.json`

function toggleSpinner(flag) {
    if (flag === true) {
        loader.classList.remove('d-none')
    } else {
        loader.classList.add('d-none')
    }
}

function snackBar(title, icon) {
    Swal.fire({
        title,
        icon,
        timer: 1000
    })
}

function blogObjToArr(obj) {
    let blogsArr = []
    for (const key in obj) {
        obj[key].id = key
        blogsArr.unshift(obj[key])
    }
    return blogsArr
}

const createCards = arr => {
    let result = arr.map(post => {
        return `<div class="col-md-3 col-sm-6">
                <div class="card"  id="${post.id}">
                    <div class="card-header">
                        <h3>${post.Title}</h3>
                    </div>
                    <div class="card-body">
                        <p>${post.content}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-info btn-sm" id="onEditbtn" onclick ="onEdit(this)">Edit</button>
                        <button class="btn btn-danger btn-sm"onclick ="onRemove(this)">Remove</button>

                    </div>
                </div>
            </div>`;

    }).join("");
    postContainer.innerHTML = result
}


const makeApiCall = async (apiUrl, methodName, msgBody) => {
    msgBody = msgBody ? JSON.stringify(msgBody) : null
    toggleSpinner(true)

    try {
        const res = await fetch(apiUrl, {
            method: methodName,
            body: msgBody,
            headers: {
                auth: "Token form Ls",
                "content-type": "application/json"
            }
        })
        let data = await res.json()
        cl(data)
        if (!res.ok) {
            let err = res.statusText || data.error || "Network error!!!"
            throw new Error(err)
        }
        return (data)
    } finally {
        toggleSpinner(false)
    }

}

(async function fetchBlogs() {
    try {
        let data = await makeApiCall(POST_URL, "GET", null)
        cl(data)
        let blogsArr = blogObjToArr(data)
        cl(blogsArr)
        createCards(blogsArr)
    }
    catch (err) {
        snackBar("something went wrong while fetching blog!!", "error")
    }
})()






async function obBlogAdd(eve) {
    try {
        eve.preventDefault()

        const blog = {
            Title: titleCntrl.value,
            content: contentCntrl.value,
            useId: userIdCntrl.value
        }
        cl(blog)
        let data = await makeApiCall(POST_URL, "POST", blog)
        blog.id = data.name
        let card = document.createElement('div')
        card.className = `card mb-3 shadow rounded`;
        card.id = blog.id;
        card.innerHTML = `
        <div class="card-header">
                        <h3>${blog.Title}</h3>
                    </div>
                    <div class="card-body">
                        <p>${blog.content}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-info btn-sm" id="onEditbtn" onclick="onEdit(this)">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick ="onRemove(this)">Remove</button>

                    </div>`
        postContainer.prepend(card)
        blogForm.reset()
        snackBar(`Blog created successfully!!`, "success")

    }
    catch (err) {
        snackBar("something went wrong while creating new blog!!", "error")

    }
}

async function onRemove(ele) {
    try {
        let getconfirm = await Swal.fire({
            title: "Are you want to Remove this blog?",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, Remove it!"
        })
        if (getconfirm.isConfirmed) {
            let REMOVE_ID = ele.closest('.card')
            cl(REMOVE_ID)

            //remove url
            const REMOVE_URL = `${BASE_URL}/player/${REMOVE_ID}.json`;
            cl(REMOVE_URL)

            //api call
            let res = makeApiCall(REMOVE_URL, "DELETE", null)

            ele.closest('.col-md-3').remove();
            snackBar(`The blog with id ${REMOVE_ID} is removed successfully!!!!`, "success")
        }
    }
    catch (err) {
        snackBar("something went wrong while removing blog!!", "error")
    }

}

async function onEdit(ele) {
    try {
        let EDIT_ID = ele.closest('.card').id
        cl(EDIT_ID)

        localStorage.setItem("EDIT_ID", EDIT_ID)
        //edit url
        let EDIT_URL = `${BASE_URL}/player/${EDIT_ID}.json`;
        cl(EDIT_URL)

        //api call
        let blog = await makeApiCall(EDIT_URL, "GET", null)
        cl(blog)

        titleCntrl.value = blog.Title;
        contentCntrl.value = blog.content;
        userIdCntrl.value = blog.useId;

        updatePostBtn.classList.remove("d-none")
        addPostBtn.classList.add("d-none")

    }
    catch (err) {
        // snackBar("something went wrong while editing blog!!", "error")
    }
}

async function onUpdate(ele) {
    try {
        let UPDATED_ID = localStorage.getItem('EDIT_ID')
        cl(UPDATED_ID)

        const updated_url = `${BASE_URL}/player/${UPDATED_ID}.json`;
        cl(updated_url)

        let UPDATED_OBJ = {
            Title: titleCntrl.value,
            content: contentCntrl.value,
            userId: userIdCntrl.value,
            id: UPDATED_ID
        }
        cl(UPDATED_OBJ)

        //api call

        let res = await makeApiCall(updated_url, "PATCH", UPDATED_OBJ)

        const card = document.getElementById(UPDATED_ID)
        card.querySelector('.card-header h3').innerHTML = res.Title
        card.querySelector('.card-body p').innerHTML = res.content

        blogForm.reset()
        updatePostBtn.classList.add('d-none')
        addPostBtn.classList.remove('d-none')

        snackBar(`The blog updated successfully!!!`, "success")


    }
    catch (err) {
        snackBar("something went wrong while updateing blog!!", "error")
    }
}

updatePostBtn.addEventListener("click", onUpdate)
blogForm.addEventListener("submit", obBlogAdd)
