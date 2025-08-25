const inputLimite = document.getElementById("limite");
const botonGenerar = document.getElementById("generar");
const salida = document.getElementById("salida");
const inputParrafo = document.getElementById("parrafo");
const inputPalabra = document.getElementById("palabra");

// serie de primos ojito
function workerPrimos(e) {
  const cantidad = e.data;
  const primos = [];
  let num = 2;
  while (primos.length < cantidad) {
    let esPrimo = true;
    for (let i = 2; i * i <= num; i++) {
      if (num % i === 0) {
        esPrimo = false;
        break;
      }
    }
    if (esPrimo) primos.push(num);
    num++;
  }
  postMessage(primos);
}


function workerBusqueda(e) {
  const { parrafo, palabra } = e.data;
  const palabras = parrafo
    .replace(/[.,;:!?¿¡()"]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map(p => p.toLowerCase())
    .sort();
  // Busqueda binaria ojito
  let izq = 0, der = palabras.length - 1, encontrado = false;
  while (izq <= der) {
    const mid = Math.floor((izq + der) / 2);
    if (palabras[mid] === palabra) {
      encontrado = true;
      break;
    }
    if (palabras[mid] < palabra) izq = mid + 1;
    else der = mid - 1;
  }
  postMessage({ encontrado, palabra });
}

function crearWorker(fn) {
  const blob = new Blob(["onmessage = " + fn.toString()], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);
  return new Worker(url);
}

botonGenerar.addEventListener("click", () => {
  salida.textContent = "Calculando...\n";

  
  const limite = parseInt(inputLimite.value);
  const wPrimos = crearWorker(workerPrimos);
  wPrimos.onmessage = (e) => {
    salida.textContent += `Primos: ${e.data.join(", ")}\n`;
  };
  wPrimos.postMessage(limite);

 
  const parrafo = inputParrafo.value;
  const palabra = inputPalabra.value.trim().toLowerCase();
  const wBusqueda = crearWorker(workerBusqueda);
  wBusqueda.onmessage = (e) => {
    const { encontrado, palabra } = e.data;
    salida.textContent += `Palabra "${inputPalabra.value}": ${encontrado ? 'Encontrada' : 'No encontrada'}\n`;
  };
  wBusqueda.postMessage({ parrafo, palabra });
  });