import React from 'react';

// NOTA: Este componente reemplaza a ProductCard y solo necesita el ID del trago 
// y la función de click para abrir el modal de detalle.
const DrinkCard = ({ drink, onDrinkClick }) => {
    // Usamos strDrinkThumb (imagen) y strDrink (nombre/descripción) de la API de catálogo
    const { idDrink, strDrink, strDrinkThumb } = drink;

    return (
        <div 
            className="drink-card" 
            // Llama a la función con el idDrink del cóctel actual
            onClick={() => onDrinkClick(idDrink)}
            title={`Ver detalles de ${strDrink}`}
        >
            <div className="image-container">
                <img 
                    src={strDrinkThumb} 
                    alt={strDrink} 
                    className="drink-image"
                    // Fallback de imagen
                    onError={(e) => {
                        e.target.onerror = null; 
                        e.target.src = "https://placehold.co/400x400/3498db/ffffff?text=No+Image";
                    }}
                />
            </div>
            <div className="card-info">
                <h3 className="drink-title">{strDrink}</h3>
                <p className="drink-id">ID: {idDrink}</p>
                <div className="button-group">
                    <button className="btn-details">Ver Detalle</button>
                </div>
            </div>
        </div>
    );
};

export default DrinkCard;