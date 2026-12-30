import Link from 'next/link';
import type { CarLite } from '@/lib/lite';
import { Price } from './Price';

export function CarItem({ car, eager = false, level: H = 'h3' }: { car: CarLite; eager?: boolean; level?: 'h2' | 'h3' }) {
  return (
    <Link className="car" href={`/inventory/${car.id}`}>
      <div className="car-photo">
        <img src={car.photo} alt="" width={800} height={600} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      </div>
      <div className="car-body">
        <H><small>{car.maker} </small>{car.model}</H>
        <p className="grade">{car.grade}</p>
        <p className="facts">{car.year}年　{car.km === null ? '走行不明' : `${car.km}万km`}　{car.mission}</p>
        <Price value={car.price === null ? null : car.priceText} />
      </div>
    </Link>
  );
}
