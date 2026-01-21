import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [list, setList] = useState([])
  const [selectedList, setSelectedList] = useState(null)
  const [newListName, setNewListName] = useState('')
  // Usamos este mismo estado para el formulario (tanto crear como editar)
  const [newProduct, setNewProduct] = useState({ nombre: '', precio: '', cantidad: 1 })
  
  // ESTADO NUEVO: Para saber qué ID estamos editando (null si no estamos editando)
  const [editingId, setEditingId] = useState(null)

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

  // --- LÓGICA DE EDICIÓN ---

  // 1. Función para cargar los datos del producto en el formulario
  const cargarDatosEdicion = (product) => {
    setEditingId(product.id); // Guardamos el ID que vamos a editar
    setNewProduct({
        nombre: product.nombre,
        precio: product.precio,
        cantidad: product.cantidad
    });
  };

  // 2. Función para cancelar la edición y limpiar el formulario
  const cancelarEdicion = () => {
    setEditingId(null);
    setNewProduct({ nombre: '', precio: '', cantidad: 1 });
  };

  // --- MANEJADOR DEL FORMULARIO (CREAR O EDITAR) ---
  const handleProductSubmit = (e) => {
    e.preventDefault();
    if (!selectedList) return;
    
    // Si existe un editingId, hacemos PUT (Actualizar)
    if (editingId) {
        axios.put(`http://localhost:8000/api/products/${editingId}/`, {
            ...newProduct,
            lista_de_compra: selectedList.id
        })
        .then(() => {
            refreshSelectedList(selectedList.id);
            cancelarEdicion(); // Importante: Limpiar modo edición
        })
        .catch(err => console.error("Error al actualizar:", err));
    } 
    // Si NO existe editingId, hacemos POST (Crear nuevo)
    else {
        axios.post('http://localhost:8000/api/products/', {
            ...newProduct,
            lista_de_compra: selectedList.id
        })
        .then(() => {
            refreshSelectedList(selectedList.id);
            // Solo limpiamos los campos, seguimos en modo crear
            setNewProduct({ nombre: '', precio: '', cantidad: 1 });
        })
        .catch(err => console.error("Error al crear:", err));
    }
  }

  // Eliminar producto
  const handleDeleteProduct = (productId) => {
    if(!window.confirm("¿Seguro que quieres eliminar este producto?")) return;
    
    // Si estamos editando justo el que borramos, cancelamos edición
    if(editingId === productId) cancelarEdicion();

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
            fetchLists(); 
          })
  }

  // --- VISTA DETALLE DE LISTA ---
  if (selectedList) {
    return (
      <div className="container">
        <button onClick={() => {
            setSelectedList(null);
            cancelarEdicion(); // Limpiar si salimos de la lista
        }}>Volver a las listas</button>
        
        <h2>Lista: {selectedList.nombre}</h2>
        <p style={{ color: '#aaa', marginTop: '-10px' }}>
           Creada el: {formatearFecha(selectedList.created_at)}
        </p>
        
        <h3>Productos:</h3>
        <ul>
          {selectedList.products.map(product => (
            // Agregamos una clase visual si se está editando este item
            <li key={product.id} style={{ border: editingId === product.id ? '2px solid #fca311' : '' }}>
              <strong>{product.nombre}</strong> Precio: ${product.precio}  -- Cantidad: {product.cantidad}
              
              <div style={{ float: 'right' }}>
                  {/* Botón MODIFICAR */}
                  <button 
                    style={{ marginRight: '10px', backgroundColor: '#fca311', color: '#000' }}
                    onClick={() => cargarDatosEdicion(product)}
                  >
                    Modificar
                  </button>

                  {/* Botón ELIMINAR */}
                  <button 
                    className="delete-btn" 
                    onClick={() => handleDeleteProduct(product.id)}
                  >
                    Eliminar
                  </button>
              </div>
            </li>
          ))}
        </ul>

        {/* El formulario cambia dinámicamente según si editamos o creamos */}
        <div className="card" style={{ border: editingId ? '1px solid #fca311' : 'none' }}>
          <h3>{editingId ? 'Modificar Producto' : 'Añadir Producto'}</h3>
          
          <form onSubmit={handleProductSubmit}>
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
            
            <button type="submit" style={{ backgroundColor: editingId ? '#fca311' : '' }}>
                {editingId ? 'Guardar Cambios' : 'Añadir Producto'}
            </button>
            
            {/* Botón extra para cancelar edición */}
            {editingId && (
                <button type="button" onClick={cancelarEdicion} style={{ backgroundColor: '#555', marginLeft: '10px' }}>
                    Cancelar
                </button>
            )}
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