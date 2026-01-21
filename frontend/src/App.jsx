import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [list, setList] = useState([])
  const [selectedList, setSelectedList] = useState(null)
  const [newListName, setNewListName] = useState('')
  const [newProduct, setNewProduct] = useState({ nombre: '', precio: '', cantidad: 1 })
  

const formatearFecha = (fechaISO) => {
    const fecha = new Date(fechaISO);
    return fecha.toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Carga de listas
  const fetchLists = () => {
    axios.get('http://localhost:8000/api/lists/')
      .then(res => setList(res.data))
      .catch(err => console.error(err))
  }

  useEffect(() => {
    fetchLists();
  }, [])

const handleCreateList = (e) => {
    e.preventDefault();
    axios.post('http://localhost:8000/api/lists/', { nombre: newListName })
      .then(() => {
        setNewListName('');
        fetchLists();
      }) 
}

  // Añadir producto
  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!selectedList) return;
    
    axios.post('http://localhost:8000/api/products/', {
      ...newProduct,
      lista_de_compra: selectedList.id
    })
      .then(() => {
        axios.get(`http://localhost:8000/api/lists/${selectedList.id}/`)
          .then(res => {
            setSelectedList(res.data);
            setNewProduct({ nombre: '', precio: '', cantidad: 1 })
            fetchLists();
          })
      })
      .catch(err => console.error(err))
  }

// --- NUEVO: Eliminar producto ---
  const handleDeleteProduct = (productId) => {
    // Confirmación simple (opcional)
    if(!window.confirm("¿Seguro que quieres eliminar este producto?")) return;

    axios.delete(`http://localhost:8000/api/products/${productId}/`)
        .then(() => {
            refreshSelectedList(selectedList.id);
        })
        .catch(err => console.error("Error al eliminar:", err));
  }


  const refreshSelectedList = (id) => {
    axios.get(`http://localhost:8000/api/lists/${id}/`)
          .then(res => {
            setSelectedList(res.data);
            setNewProduct({ nombre: '', precio: '', cantidad: 1 })
            fetchLists(); 
          })
  }
  //detalle de la lista seleccionada

  if (selectedList) {
    return (
      <div className="container">
        <button onClick={() => setSelectedList(null)}>Volver a las listas</button>
        <h2>Lista: {selectedList.nombre}</h2>
        <p style={{ color: '#aaa', marginTop: '-10px' }}>
           Creada el: {formatearFecha(selectedList.created_at)}
        </p>
        
        <h3>Productos:</h3>
        <ul>
          {selectedList.products.map(product => (
            <li key={product.id}>
              <strong>{product.nombre}</strong> Precio: ${product.precio}  -- Cantidad: {product.cantidad}
            {/* Botón de eliminar */}
              <button 
                className="delete-btn" 
                onClick={() => handleDeleteProduct(product.id)}
              >
                Eliminar
              </button>
            
            </li>
          ))}

          
        </ul>

        <div className="card">
          <h3>Añadir Producto</h3>
          <form onSubmit={handleAddProduct}>
            <input 
              placeholder="Nombre" 
              value={newProduct.nombre} 
              onChange={e => setNewProduct({ ...newProduct, nombre: e.target.value })} 
              required 
            />
            <input 
              type="number" 
              placeholder="Precio" 
              value={newProduct.precio} 
              onChange={e => setNewProduct({ ...newProduct, precio: e.target.value })} 
              required 
            />
            <input 
              type="number" 
              placeholder="Cantidad" 
              value={newProduct.cantidad} 
              onChange={e => setNewProduct({ ...newProduct, cantidad: e.target.value })} 
              required 
              min="1" 
            />
            <button type="submit">Añadir Producto</button>
          </form>
        </div>
      </div>
    )
  }

  // Ver todas las listas
  return (
    <div className="container">
      <h1>Listas de Compra</h1>
      
      <div className="card">
        <form onSubmit={handleCreateList}>
          <input 
            placeholder="Nombre de la nueva lista" 
            value={newListName} 
            onChange={e => setNewListName(e.target.value)} 
            required 
          />
          <button type="submit">Crear Lista</button>
        </form>
      </div>
    
      <div className="list-grid">
        {list.map(list => (
          <div key={list.id} className="list-item" onClick={() => setSelectedList(list)}>
            <h3>{list.nombre}</h3>
            <small>Creada el: {formatearFecha(list.created_at)}</small>
            <p>{list.products.length} productos</p>
      </div>
        ))}
      </div>
    </div>
  )
}

export default App
