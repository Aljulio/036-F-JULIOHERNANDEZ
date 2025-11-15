import React from 'react';

const DrinkDetailModal = ({ drink, isLoading, onClose }) => {
    // Si no hay 'drink' cargado, o si no está cargando, no mostrar el modal
    if (!drink && !isLoading) {
        return null;
    }

    // Función para extraer y combinar ingredientes y medidas de los campos strIngredientN y strMeasureN
    const getIngredientsList = (drinkData) => {
        const ingredients = [];
        for (let i = 1; i <= 15; i++) {
            const ingredient = drinkData[`strIngredient${i}`];
            const measure = drinkData[`strMeasure${i}`];

            if (ingredient && ingredient.trim() !== "") {
                // Combina medida e ingrediente
                ingredients.push(`${measure ? measure.trim() : ''} ${ingredient.trim()}`);
            }
        }
        return ingredients.filter(item => item.trim() !== '');
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-button" onClick={onClose}>&times;</button>
                
                {isLoading || !drink ? (
                    <div className="loading-modal">Cargando detalles...</div>
                ) : (
                    <>
                        <h2 className="modal-title">Detalle del Cóctel: {drink.strDrink}</h2>
                        
                        <div className="detail-grid">
                            <div className="detail-image-container">
                                <img 
                                    src={drink.strDrinkThumb} 
                                    alt={drink.strDrink} 
                                    className="modal-image"
                                    onError={(e) => {
                                        e.target.onerror = null; 
                                        e.target.src = "https://placehold.co/400x400/3498db/ffffff?text=No+Image";
                                    }}
                                />
                            </div>
                            
                            <div className="detail-info">
                                
                                <p><strong>Categoría:</strong> {drink.strCategory || 'N/A'}</p>
                                <p><strong>Alcohol:</strong> {drink.strAlcoholic || 'N/A'}</p>
                                <p><strong>Tipo de Vaso:</strong> {drink.strGlass || 'N/A'}</p>
                                <p><strong>ID del Trago:</strong> {drink.idDrink}</p>

                                <h3>Instrucciones:</h3>
                                <p className="instructions">{drink.strInstructions || drink.strInstructionsES || 'No hay instrucciones disponibles.'}</p>
                                
                                <h3>Ingredientes:</h3>
                                <ul className="ingredients-list">
                                    {getIngredientsList(drink).map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>

                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default DrinkDetailModal;