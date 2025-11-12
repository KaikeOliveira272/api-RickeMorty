const characterName = document.getElementById("characterName")
const characterId = document.getElementById("characterId")
const searchForm = document.getElementById("searchForm")
const btnReset = document.getElementById("btn-reset")
const content = document.getElementById("content")
const resultContainer = document.getElementById("result-style")
const image = document.getElementById("img")
const errorMessage = document.getElementById("error-message")

const keys = ["name", "status", "species", "gender", "origin", "episode"]
const newKeys = {
  name: "📛 Nome",
  status: "💚 Status",
  species: "👾 Espécie",
  gender: "⚧️ Gênero",
  origin: "🪐 Planeta de Origem",
  episode: "📺 Episódios",
}

// Busca por ID ou por nome
const fetchCharacter = async (value, searchType = "id") => {
  try {
    let url

    if (searchType === "name") {
      url = `https://rickandmortyapi.com/api/character/?name=${encodeURIComponent(value)}`
    } else {
      url = `https://rickandmortyapi.com/api/character/${value}`
    }

    const res = await fetch(url)

    if (!res.ok) {
      throw new Error("Personagem não encontrado")
    }

    const data = await res.json()

    // Se foi busca por nome, retorna o primeiro resultado
    if (searchType === "name" && data.results) {
      return data.results[0]
    }

    return data
  } catch (error) {
    throw new Error(error.message)
  }
}

// Constrói o resultado na tela
const buildResult = (result) => {
  content.innerHTML = ""

  keys.forEach((key) => {
    const elem = document.getElementById(key)

    if (elem.checked === true) {
      let displayValue = ""

      if (Array.isArray(result[key])) {
        displayValue = result[key].slice(0, 5).join("\n")
        if (result[key].length > 5) {
          displayValue += `\n... e ${result[key].length - 5} mais`
        }
      } else if (key === "origin") {
        displayValue = result[key]?.name || "Desconhecido"
      } else {
        displayValue = result[key] || "N/A"
      }

      const newElem = document.createElement("p")
      newElem.innerHTML = `<strong>${newKeys[key]}:</strong> ${displayValue}`
      content.appendChild(newElem)
    }
  })
}

// Event listener para o formulário
searchForm.addEventListener("submit", async (event) => {
  event.preventDefault()

  const nameValue = characterName.value.trim()
  const idValue = characterId.value.trim()

  // Validação
  if (!nameValue && !idValue) {
    showError("Digite um nome ou ID do personagem")
    return
  }

  try {
    errorMessage.classList.remove("show")
    resultContainer.classList.remove("active")

    let result

    if (nameValue) {
      result = await fetchCharacter(nameValue, "name")
    } else {
      result = await fetchCharacter(idValue, "id")
    }

    // Limpa campos
    characterName.value = ""
    characterId.value = ""

    // Exibe resultado
    resultContainer.classList.add("active")
    image.src = result.image
    image.alt = result.name
    buildResult(result)
  } catch (error) {
    showError(error.message || "Erro ao buscar personagem")
  }
})

// Função para mostrar erro
const showError = (message) => {
  resultContainer.classList.remove("active")
  errorMessage.textContent = "❌ " + message
  errorMessage.classList.add("show")
}

// Reset do formulário
btnReset.addEventListener("click", () => {
  content.innerHTML = ""
  characterName.value = ""
  characterId.value = ""
  resultContainer.classList.remove("active")
  errorMessage.classList.remove("show")
  document.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.checked = cb.name === "name" || cb.name === "status" || cb.name === "species"
  })
})
