import React, { useState, useEffect, useMemo, useCallback } from 'react';

// URL de la API de TheCocktailDB (filtrar por categoría Cocktail)
const API_URL = 'https://thecocktaildb.com/api/json/v1/1/filter.php?c=Cocktail';
const ITEMS_PER_PAGE = 8; // Productos por página

// Inicializa el ID para simular nuevos productos, usando un prefijo
let nextSimId = 21; 

// ===================================
// 1. ESTILO BÁSICO (CSS mínimo necesario para el layout)
// ===================================
const AppStyles = () => (
    <style>
        {`
            body { font-family: 'Inter', sans-serif; margin: 0; background-color: #f4f7f9; }
            .app-container { min-height: 100vh; display: flex; flex-direction: column; }
            
            /* Header and Nav */
            header { background-color: #ffffff; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
            nav { max-width: 1200px; margin: 0 auto; padding: 15px; display: flex; justify-content: center; gap: 20px; }
            .nav-link { cursor: pointer; padding: 5px 10px; transition: color 0.2s, border-bottom 0.2s; color: #555; text-decoration: none; font-weight: 500; }
            .nav-link.active { color: #4f46e5; border-bottom: 2px solid #4f46e5; }

            /* Main and Sections */
            main { flex-grow: 1; max-width: 1200px; margin: 0 auto; width: 100%; padding: 20px; }
            .page-section { display: none; padding: 20px 0; }
            .page-section.active { display: block; }
            
            /* Buttons */
            .btn-primary, .btn-secondary, .btn-action { padding: 10px 20px; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: background-color 0.2s; }
            .btn-primary { background-color: #4f46e5; color: white; }
            .btn-primary:hover { background-color: #4338ca; }
            .btn-secondary { background-color: #e5e7eb; color: #374151; }
            .btn-secondary:hover { background-color: #d1d5db; }
            .btn-delete { background-color: #ef4444; color: white; }
            .btn-delete:hover { background-color: #dc2626; }
            .btn-edit { background-color: #f59e0b; color: white; }
            .btn-edit:hover { background-color: #d97706; }

            /* Grid and Cards */
            .products-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 30px; }
            .product-card { background-color: white; padding: 15px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; display: flex; flex-direction: column; }
            .product-card:hover { transform: translateY(-5px); box-shadow: 0 8px 15px rgba(0,0,0,0.15); }
            .product-card img { width: 100%; height: 160px; object-fit: cover; border-radius: 6px; margin-bottom: 10px; }
            .card-actions { display: flex; justify-content: space-between; align-items: center; padding-top: 10px; margin-top: auto; border-top: 1px solid #eee;}

            /* Modal */
            .modal-overlay { position: fixed; inset: 0; background-color: rgba(0, 0, 0, 0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
            .modal-content { background-color: white; border-radius: 10px; max-width: 500px; width: 100%; padding: 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); }
            .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 15px; }
            .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
            
            /* Form */
            .form-group { margin-bottom: 15px; }
            .form-input, .form-textarea { width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 6px; box-sizing: border-box; }

            /* Others */
            .controls-api { display: flex; flex-wrap: wrap; gap: 15px; align-items: center; justify-content: center; margin-bottom: 20px; }
            .controls-api input { flex-grow: 1; min-width: 250px; padding: 10px; border-radius: 8px; border: 1px solid #ccc; }
            .pagination { display: flex; justify-content: center; margin-top: 30px; gap: 5px; }
            .pagination button { padding: 8px 15px; border: 1px solid #ccc; border-radius: 5px; background-color: white; cursor: pointer; }
            .pagination button.active { background-color: #4f46e5; color: white; border-color: #4f46e5; }

            .card-inicio { text-align: center; background-color: white; padding: 40px; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.1); margin-top: 40px; }
            .university-logo { width: 100px; height: 100px; border-radius: 50%; margin: 0 auto 20px; display: block; }
            .stack-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
            .stack-item { background-color: #f0f4ff; padding: 20px; border-radius: 8px; text-align: center; }
            .back-link { display: flex; justify-content: center; gap: 15px; margin-top: 30px; }
            footer { background-color: #374151; color: white; text-align: center; padding: 15px 0; }
        `}
    </style>
);


// ===================================
// 2. COMPONENTE TARJETA DE PRODUCTO (ProductCard)
// ===================================
const ProductCard = React.memo(({ product, onProductClick, onEdit, onDelete }) => (
    <div 
        className="product-card"
        onClick={() => onProductClick(product)}
    >
        <img 
            src={product.image} 
            alt={product.title} 
            // Fallback de imagen en caso de error
            onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/150x150/4f46e5/ffffff?text=Cocktail"}} 
        />
        <h3 style={{fontSize: '1.2em', fontWeight: 'bold', margin: '5px 0', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis'}}>{product.title}</h3>
        <p style={{fontSize: '0.9em', color: '#666', marginBottom: '10px'}}>{product.category}</p>
        <div className="card-actions">
            <span style={{fontSize: '1.5em', fontWeight: 'bolder', color: '#4f46e5'}}>${product.price}</span>
            <div style={{display: 'flex', gap: '8px'}}>
                <button 
                    className="btn-action btn-edit"
                    style={{padding: '5px 10px'}}
                    onClick={(e) => { e.stopPropagation(); onEdit(product); }}
                    title="Editar"
                >
                    Editar
                </button>
                <button 
                    className="btn-action btn-delete"
                    style={{padding: '5px 10px'}}
                    onClick={(e) => { e.stopPropagation(); onDelete(product.id); }}
                    title="Eliminar"
                >
                    X
                </button>
            </div>
        </div>
    </div>
));

// ===================================
// 3. COMPONENTE MODAL DE PRODUCTO (ProductModal)
// ===================================
const ProductModal = ({ product, onClose, onEdit, onDelete }) => {
    if (!product) return null;

    // Manejador de eliminación
    const handleDelete = () => {
        // Usamos window.confirm solo como marcador, ya que alert/confirm están prohibidos en producción.
        // En una aplicación real, esto se reemplazaría por un modal personalizado.
        if (window.confirm(`¿Estás seguro de que quieres eliminar ${product.title}? (Simulado)`)) {
             onDelete(product.id);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 style={{color: '#4f46e5', margin: 0}}>{product.title}</h2>
                    <button onClick={onClose} style={{background: 'none', border: 'none', fontSize: '1.5em', cursor: 'pointer', color: '#999'}}>
                        &times;
                    </button>
                </div>

                <img 
                    src={product.image} 
                    alt={product.title} 
                    style={{width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '15px'}}
                    onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/400x200/4f46e5/ffffff?text=Cocktail"}}
                />
                
                <p style={{fontSize: '1.5em', fontWeight: 'bold', marginBottom: '5px'}}>${product.price}</p>
                <p style={{fontSize: '0.9em', color: '#4f46e5', marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid #eee'}}>Categoría: {product.category}</p>
                
                <p style={{color: '#333', lineHeight: '1.5'}}>
                    {product.description || "Descripción no disponible."}
                </p>

                <div className="modal-actions">
                    <button 
                        onClick={() => onEdit(product)} 
                        className="btn-action btn-edit"
                    >
                        Editar
                    </button>
                    <button 
                        onClick={handleDelete} 
                        className="btn-action btn-delete"
                    >
                        Eliminar
                    </button>
                </div>
            </div>
        </div>
    );
};

// ===================================
// 4. COMPONENTE FORMULARIO (ProductForm)
// ===================================
const ProductForm = ({ product, isVisible, onClose, onSave }) => {
    const isEditing = !!product;

    const [formData, setFormData] = useState({
        id: '',
        title: '',
        price: '',
        category: 'Cocktail',
        image: '',
        description: ''
    });

    useEffect(() => {
        if (isVisible) {
            if (isEditing && product) {
                setFormData(product);
            } else {
                setFormData({
                    id: '',
                    title: '',
                    price: (Math.random() * 10 + 5).toFixed(2), 
                    category: 'Cocktail',
                    image: '',
                    description: ''
                });
            }
        }
    }, [product, isEditing, isVisible]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    if (!isVisible) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2 style={{fontSize: '1.8em', fontWeight: 'bold', color: '#4f46e5', marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '10px'}}>
                    {isEditing ? 'Editar Producto' : 'Crear Nuevo Producto'}
                </h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <input 
                            type="text" 
                            name="title"
                            placeholder="Nombre del Producto" 
                            value={formData.title} 
                            onChange={handleChange} 
                            required
                            className="form-input"
                        />
                    </div>
                    <div className="form-group">
                        <input 
                            type="number" 
                            name="price"
                            placeholder="Precio (ej: 12.99)" 
                            value={formData.price} 
                            onChange={handleChange} 
                            step="0.01"
                            required
                            className="form-input"
                        />
                    </div>
                    <div className="form-group">
                        <input 
                            type="url" 
                            name="image"
                            placeholder="URL de la Imagen" 
                            value={formData.image} 
                            onChange={handleChange} 
                            required
                            className="form-input"
                        />
                    </div>
                    <div className="form-group">
                        <textarea
                            name="description"
                            placeholder="Descripción"
                            value={formData.description}
                            onChange={handleChange}
                            rows="3"
                            className="form-textarea"
                        ></textarea>
                    </div>
                    
                    <div className="modal-actions">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            className="btn-secondary"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            className="btn-primary"
                        >
                            {isEditing ? 'Guardar Cambios' : 'Crear Producto'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ===================================
// 5. COMPONENTE PRINCIPAL (APP)
// ===================================
function App() {
    // ESTADOS GLOBALES
    const [activeSection, setActiveSection] = useState('inicio');
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    
    // ESTADOS CRUD y Modal
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [productToEdit, setProductToEdit] = useState(null); 

    // LÓGICA SPA Y NAVEGACIÓN
    const handleNavClick = useCallback((sectionId) => {
        setActiveSection(sectionId);
    }, []);

    // LÓGICA DE MODAL (VER/EDITAR)
    const handleProductClick = (product) => {
        setSelectedProduct(product);
        setProductToEdit(null);
    };

    const handleEditClick = (product) => {
        setSelectedProduct(null); 
        setProductToEdit(product);
        setIsFormVisible(true);
    };

    const handleCloseModal = () => {
        setSelectedProduct(null);
        setProductToEdit(null);
        setIsFormVisible(false);
    };
    
    const handleCreateClick = () => {
        setProductToEdit(null); 
        setIsFormVisible(true);
    };

    // LÓGICA CRUD (SIMULADA EN ESTADO)
    const createProduct = (newProductData) => {
        const newProduct = { 
            ...newProductData, 
            id: `sim-${nextSimId++}` 
        }; 
        setAllProducts(prevProducts => [newProduct, ...prevProducts]);
        handleCloseModal();
        setCurrentPage(1);
    };

    const updateProduct = (updatedProductData) => {
        setAllProducts(prevProducts => 
            prevProducts.map(p => 
                p.id === updatedProductData.id ? updatedProductData : p
            )
        );
        handleCloseModal(); 
    };

    const deleteProduct = (id) => {
        setAllProducts(prevProducts => prevProducts.filter(p => p.id !== id));
        handleCloseModal(); 
    };


    // LÓGICA DE CARGA INICIAL (R: READ)
    const fetchProducts = useCallback(() => {
        setLoading(true);
        fetch(API_URL)
            .then(res => res.json())
            .then(data => {
                // Acceder al array 'drinks' y mapear propiedades
                const drinks = data.drinks || []; 
                
                const productsWithIds = drinks.map((p) => ({
                    // Mapeo de la API (idDrink, strDrink, strDrinkThumb) a las propiedades de la App (id, title, image)
                    id: p.idDrink, 
                    title: p.strDrink,
                    image: p.strDrinkThumb,
                    // Propiedades Mock para CRUD simulado:
                    price: (Math.random() * 10 + 5).toFixed(2), 
                    category: 'Cocktail', 
                    description: `Refrescante cóctel: ${p.strDrink}. ID: ${p.idDrink}.`
                }));
                
                setAllProducts(productsWithIds);
                setLoading(false);
            })
            .catch(error => {
                console.error("Error al cargar la API:", error);
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        if (activeSection === 'consumo' && allProducts.length === 0 && !loading) {
            fetchProducts();
        }
        setCurrentPage(1); 
    }, [activeSection, allProducts.length, loading, fetchProducts]);

    // LÓGICA DE FILTRO Y PAGINACIÓN 
    const filteredProducts = useMemo(() => {
        if (!searchTerm) return allProducts;
        return allProducts.filter(product =>
            product.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
            (product.category && product.category.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [allProducts, searchTerm]);

    const paginatedProducts = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredProducts.slice(startIndex, endIndex);
    }, [filteredProducts, currentPage]);

    const totalPages = useMemo(() => {
        return Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
    }, [filteredProducts.length]);

    // RENDERIZADO DE LA PAGINACIÓN
    const renderPaginationButtons = () => {
        const buttons = [];
        if (totalPages === 0) {
            return null;
        }

        const maxButtonsToShow = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxButtonsToShow / 2));
        let endPage = Math.min(totalPages, startPage + maxButtonsToShow - 1);

        if (endPage - startPage < maxButtonsToShow - 1) {
            startPage = Math.max(1, endPage - maxButtonsToShow + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            buttons.push(
                <button
                    key={i}
                    className={i === currentPage ? 'active' : ''}
                    onClick={() => setCurrentPage(i)}
                >
                    {i}
                </button>
            );
        }
        
        return (
            <>
                {currentPage > 1 && (
                    <button 
                        onClick={() => setCurrentPage(currentPage - 1)}
                    >
                        &larr; Anterior
                    </button>
                )}
                {buttons}
                {currentPage < totalPages && (
                    <button 
                        onClick={() => setCurrentPage(currentPage + 1)}
                    >
                        Siguiente &rarr;
                    </button>
                )}
            </>
        );
    };

    // ESTRUCTURA PRINCIPAL DE LA SPA
    return (
        <div className="app-container">
            <AppStyles />
            <header>
                <nav>
                    <a onClick={() => handleNavClick('inicio')} className={`nav-link ${activeSection === 'inicio' ? 'active' : ''}`}>Inicio</a>
                    <a onClick={() => handleNavClick('stacks')} className={`nav-link ${activeSection === 'stacks' ? 'active' : ''}`}>Stacks</a>
                    <a onClick={() => handleNavClick('consumo')} className={`nav-link ${activeSection === 'consumo' ? 'active' : ''}`}>Consumo API</a>
                </nav>
            </header>

            <main>
                {/* SECCIÓN 1: INICIO */}
                <section id="inicio" className={`page-section ${activeSection === 'inicio' ? 'active' : ''}`}>
                    <div className="card-inicio">
                        {/* EDICIÓN APLICADA: La fuente de la imagen ahora es "umg.jpg" */}
                        <img 
                            src="umg.jpg" 
                            alt="Logo de la Universidad UMG" 
                            className="university-logo" 
                        />
                        <h1>Desarrollo Web con API</h1>
                        
                        <div style={{marginTop: '20px'}}>
                            <p><strong>Nombre:</strong> Julio Alberto Hernandez Morales</p>
                            <p><strong>Carné:</strong> 1790-22-12000</p>
                        </div>
                        
                        <button onClick={() => handleNavClick('stacks')} className="btn-primary" style={{marginTop: '20px'}}>Ver Stacks &rarr;</button>
                    </div>
                </section>

                {/* SECCIÓN 2: STACKS */}
                <section id="stacks" className={`page-section ${activeSection === 'stacks' ? 'active' : ''}`}>
                    <h2 style={{textAlign: 'center', marginBottom: '20px'}}>Stacks Utilizados 🛠️</h2>
                    <div className="stack-grid">
                        <div className="stack-item"><h3>HTML5</h3><p>Estructura y semántica de la SPA.</p></div>
                        <div className="stack-item"><h3>CSS3</h3><p>Diseño Responsive y estilos.</p></div>
                        <div className="stack-item"><h3>JavaScript/React</h3><p>Lógica de SPA, estado, filtro y paginación modular.</p></div>
                        <div className="stack-item"><h3>TheCocktailDB API (CRUD Simulado)</h3><p>Fuente de datos REST para la sección de consumo con operaciones C.R.U.D. simuladas en el estado.</p></div>
                    </div>
                    <div className="back-link">
                        <button onClick={() => handleNavClick('inicio')} className="btn-secondary">&larr; Volver al Inicio</button>
                        <button onClick={() => handleNavClick('consumo')} className="btn-primary">Ir a Consumo API &rarr;</button>
                    </div>
                </section>

                {/* SECCIÓN 3: CONSUMO DE API */}
                <section id="consumo" className={`page-section ${activeSection === 'consumo' ? 'active' : ''}`}>
                    <h2 style={{textAlign: 'center', marginBottom: '25px'}}>Catálogo de Productos (Cócteles) 🛒</h2>
                    
                    <div className="controls-api">
                        <input 
                            type="text" 
                            id="search-input" 
                            placeholder="Buscar producto por nombre o categoría..." 
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="search-input"
                        />
                        <button onClick={handleCreateClick} className="btn-primary">
                            + Crear Nuevo Producto
                        </button>
                        <button onClick={fetchProducts} className="btn-secondary">
                            Recargar (Read Inicial)
                        </button>
                    </div>

                    {loading && <p style={{textAlign: 'center', color: '#4f46e5'}}>Cargando productos...</p>}
                    
                    {!loading && allProducts.length === 0 && activeSection === 'consumo' && (
                        <p style={{textAlign: 'center'}}>No se pudieron cargar los productos o no hay productos.</p>
                    )}

                    {!loading && paginatedProducts.length > 0 && (
                        <>
                            <div id="products-container" className="products-grid">
                                {paginatedProducts.map(product => (
                                    <ProductCard 
                                        key={product.id} 
                                        product={product} 
                                        onProductClick={handleProductClick} 
                                        onEdit={handleEditClick}
                                        onDelete={deleteProduct}
                                    />
                                ))}
                            </div>

                            <div className="pagination">
                                {renderPaginationButtons()}
                            </div>
                        </>
                    )}

                    {!loading && paginatedProducts.length === 0 && allProducts.length > 0 && searchTerm && (
                        <p style={{textAlign: 'center'}}>No hay resultados para "{searchTerm}".</p>
                    )}
                    
                    <div className="back-link">
                        <button onClick={() => handleNavClick('stacks')} className="btn-secondary">&larr; Volver a Stacks</button>
                    </div>
                </section>
                
                {/* Modal de visualización (READ) */}
                <ProductModal 
                    product={selectedProduct} 
                    onClose={handleCloseModal}
                    onEdit={handleEditClick}
                    onDelete={deleteProduct} 
                />

                {/* Formulario de creación/edición (CREATE/UPDATE) */}
                <ProductForm 
                    product={productToEdit}
                    isVisible={isFormVisible}
                    onClose={handleCloseModal}
                    onSave={productToEdit ? updateProduct : createProduct}
                />
            </main>

            <footer>
                <p>&copy; 2025 Proyecto SPA en React. ¡Desarrollado con Hooks! Por Julio Alberto Hernandez Morales</p>
            </footer>
        </div>
    );
}

export default App;