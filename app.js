// Simple SPA blog storing posts in localStorage
const STORAGE_KEY = 'miblog_posts_v1'

function escapeHTML(str){
  return str.replace(/[&<>\"]/g, s=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'
  })[s])
}

function loadPosts(){
  const raw = localStorage.getItem(STORAGE_KEY)
  return raw ? JSON.parse(raw) : []
}

function savePosts(posts){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts))
}

function createInitialIfEmpty(){
  const posts = loadPosts()
  if(posts.length===0){
    const initial = {
      id: Date.now(),
      title: '¿Cómo nació el dueño del fútbol? La historia de la FIFA',
      content: `¿Te has preguntado alguna vez quién organiza el Mundial de fútbol que paraliza al planeta cada cuatro años? Todo es obra de la FIFA. Aunque hoy en día es una organización gigantesca que mueve millones de dólares y une a fanáticos de todo el mundo, sus inicios fueron mucho más humildes y lógicos: poner orden al deporte más hermoso del mundo.\n\nLa FIFA (Federación Internacional de Fútbol Asociación) se fundó oficialmente el 21 de mayo de 1904 en París, Francia. En ese entonces, el fútbol estaba creciendo muy rápido, pero cada país jugaba con sus propias reglas. Por eso, siete países europeos (entre ellos Francia, Bélgica y Madrid FC representando a España) se juntaron para crear una asociación que unificara las reglas de juego.\n\nEl gran salto a la fama ocurrió en 1930, cuando la FIFA organizó la primera Copa del Mundo en Uruguay. Solo participaron 13 países y los traslados en barco duraban semanas, pero fue un éxito total donde el país anfitrión se coronó campeón. Desde ese momento, el torneo no paró de crecer, sumando cada vez más países de Sudamérica, África y Asia.\n\nEn conclusión, lo que comenzó como una pequeña reunión en una oficina de París se convirtió en la institución deportiva más importante de la Tierra. La FIFA logró su objetivo inicial: hacer del fútbol un lenguaje universal que todos jugamos y entendemos bajo las mismas reglas, uniendo a compañeros, amigos y países enteros en una sola pasión.`,
      author: 'El Rincón del Gol',
      date: new Date().toISOString(),
      comments: []
    }
    posts.push(initial)
    savePosts(posts)
  }
}

function render(){
  const posts = loadPosts().slice().reverse()
  const container = document.getElementById('posts')
  container.innerHTML = ''
  posts.forEach(post=>{
    const el = document.createElement('article')
    el.className = 'post'
    el.innerHTML = `
      <h3>${escapeHTML(post.title)}</h3>
      <div class="meta">
        Publicado por ${escapeHTML(post.author)} · ${new Date(post.date).toLocaleString()}
        <button class="delete-post" title="Borrar publicación">Eliminar publicación</button>
      </div>
      <div class="content">${escapeHTML(post.content)}</div>
      <div class="comments" data-id="${post.id}">
        <div class="comments-list"></div>
        <form class="comment-form">
          <input name="who" placeholder="Tu nombre" required />
          <textarea name="what" placeholder="Escribe un comentario" required></textarea>
          <div style="display:flex;gap:8px;align-items:center">
            <button type="submit">Comentar</button>
            <button type="button" class="toggle-comments">Ocultar/Mostrar</button>
          </div>
        </form>
      </div>
    `
    container.appendChild(el)

    const deletePostButton = el.querySelector('.delete-post')
    deletePostButton.addEventListener('click', ()=>{
      const all = loadPosts()
      const idx = all.findIndex(p=>p.id===post.id)
      if(idx===-1) return
      if(!confirm('¿Estás seguro de que quieres borrar esta publicación?')) return
      all.splice(idx, 1)
      savePosts(all)
      render()
    })

    const commentsList = el.querySelector('.comments-list')
    post.comments.forEach((c, commentIndex)=>{
      const cEl = document.createElement('div')
      cEl.className = 'comment'
      cEl.innerHTML = `
        <div>
          <strong>${escapeHTML(c.who)}</strong>
          <span>${new Date(c.date).toLocaleString()}</span>
        </div>
        <div class="what">${escapeHTML(c.what)}</div>
        <button type="button" class="delete-comment">Borrar comentario</button>
      `
      cEl.querySelector('.delete-comment').addEventListener('click', ()=>{
        const all = loadPosts()
        const idx = all.findIndex(p=>p.id===post.id)
        if(idx===-1) return
        all[idx].comments.splice(commentIndex, 1)
        savePosts(all)
        render()
      })
      commentsList.appendChild(cEl)
    })

    const form = el.querySelector('.comment-form')
    form.addEventListener('submit', e=>{
      e.preventDefault()
      const who = form.elements['who'].value.trim()
      const what = form.elements['what'].value.trim()
      if(!who || !what) return
      const all = loadPosts()
      const idx = all.findIndex(p=>p.id===post.id)
      if(idx===-1) return
      all[idx].comments.push({who,what,date:new Date().toISOString()})
      savePosts(all)
      render()
    })

    const toggle = el.querySelector('.toggle-comments')
    toggle.addEventListener('click', ()=>{
      const commentsEl = el.querySelector('.comments-list')
      commentsEl.style.display = (commentsEl.style.display==='none') ? '' : 'none'
    })
  })
}

document.addEventListener('DOMContentLoaded', ()=>{
  createInitialIfEmpty()
  render()

  document.getElementById('publish').addEventListener('click', ()=>{
    const title = document.getElementById('post-title').value.trim()
    const content = document.getElementById('post-content').value.trim()
    if(!title || !content) {
      alert('Por favor completa título y contenido antes de publicar.')
      return
    }
    const posts = loadPosts()
    posts.push({id:Date.now(),title,content,author:'Anon',date:new Date().toISOString(),comments:[]})
    savePosts(posts)
    document.getElementById('post-title').value=''
    document.getElementById('post-content').value=''
    render()
  })

  document.getElementById('clear').addEventListener('click', ()=>{
    document.getElementById('post-title').value=''
    document.getElementById('post-content').value=''
  })
})
