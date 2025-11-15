import React, { useState, useEffect } from 'react';

const ProductForm = ({ product, isVisible, onClose, onSave }) => {
    // Estado local del formulario
    const [formData, setFormData] = useState({
        title: '',
        price: '',
        description: '',
        image: 'https://i.pravatar.cc/150?img=1', // Placeholder de imagen por defecto
        category: 'electronics',
    });
    
    const isEditing = !!product; // Determina si estamos editando o creando

    // Efecto para cargar los datos del producto cuando se entra en modo edición
    useEffect(() => {
        if (isEditing && product) {
            setFormData({
                title: product.title || '',
                price: product.price || '',
                description: product.description || '',
                image: product.image || 'https://i.pravatar.cc/150?img=1',
                category: product.category || 'electronics',
            });
        } else {
            // Resetear el formulario al modo Creación
            setFormData({
                title: '',
                price: '',
                description: '',
                image: 'https://i.pravatar.cc/150?img=1',
                category: 'electronics',
            });
        }
    }, [product, isEditing]);

    if (!isVisible) {
        return null;
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'price' ? parseFloat(value) || value : value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Simulación: Añadir el ID si estamos editando
        const dataToSave = isEditing ? { ...formData, id: product.id } : formData;
        
        onSave(dataToSave);
        onClose(); 
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '700px' }}>
                <button className="modal-close-btn" onClick={onClose}>&times;</button>
                
                <h2 className="modal-title">{isEditing ? 'Editar Producto' : 'Crear Nuevo Producto'}</h2>
                
                <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
                    
                    <div className="form-group" style={{ marginBottom: '15px' }}>
                        <label htmlFor="title" style={{ display: 'block', fontWeight: 'bold' }}>Título:</label>
                        <input 
                            type="text" 
                            id="title" 
                            name="title" 
                            value={formData.title} 
                            onChange={handleChange} 
                            required 
                            style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: '15px' }}>
                        <label htmlFor="price" style={{ display: 'block', fontWeight: 'bold' }}>Precio:</label>
                        <input 
                            type="number" 
                            id="price" 
                            name="price" 
                            value={formData.price} 
                            onChange={handleChange} 
                            required 
                            step="0.01"
                            style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                        />
                    </div>
                    
                    <div className="form-group" style={{ marginBottom: '15px' }}>
                        <label htmlFor="description" style={{ display: 'block', fontWeight: 'bold' }}>Descripción:</label>
                        <textarea 
                            id="description" 
                            name="description" 
                            value={formData.description} 
                            onChange={handleChange} 
                            required 
                            rows="4"
                            style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                        ></textarea>
                    </div>

                    <div className="form-group" style={{ marginBottom: '15px' }}>
                        <label htmlFor="category" style={{ display: 'block', fontWeight: 'bold' }}>Categoría:</label>
                        <select
                            id="category" 
                            name="category" 
                            value={formData.category} 
                            onChange={handleChange} 
                            required 
                            style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                        >
                            <option value="electronics">Electronics</option>
                            <option value="jewelery">Jewelery</option>
                            <option value="men's clothing">Men's Clothing</option>
                            <option value="women's clothing">Women's Clothing</option>
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label htmlFor="image" style={{ display: 'block', fontWeight: 'bold' }}>URL de Imagen:</label>
                        <input 
                            type="url" 
                            id="image" 
                            name="image" 
                            value={formData.image} 
                            onChange={handleChange} 
                            required 
                            style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button type="button" onClick={onClose} className="btn-secondary" style={{ flex: 1, maxWidth: '150px' }}>Cancelar</button>
                        <button type="submit" className="btn-primary" style={{ flex: 1, maxWidth: '150px' }}>
                            {isEditing ? 'Guardar Cambios' : 'Crear Producto'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default ProductForm;