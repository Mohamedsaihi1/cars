import { Link } from "react-router-dom";
import { formatKm, formatPrice, useCarImage } from "../utils/carImage.js";

function CarCard({ car }) {
  const image = useCarImage(car);
  const specs = [car.year, car.fuel, formatKm(car.mileage)].filter(Boolean);

  return (
    <Link to={`/cars/${car.id}`} className="car-card">
      <div className="car-card-image">
        <img src={image} alt={`${car.Brand?.name ?? ""} ${car.model}`} loading="lazy" />
        {car.transmission && <span className="tag">{car.transmission}</span>}
      </div>
      <div className="car-card-body">
        <p className="car-card-brand">{car.Brand?.name ?? "Sans marque"}</p>
        <h3>{car.model}</h3>
        {car.description && <p className="car-card-desc">{car.description}</p>}
        <div className="car-card-specs">
          {specs.map((spec) => <span key={spec}>{spec}</span>)}
        </div>
        <div className="car-card-footer">
          <span className="price">{formatPrice(car.price)}</span>
          <span className="arrow">Voir →</span>
        </div>
      </div>
    </Link>
  );
}

export default CarCard;
