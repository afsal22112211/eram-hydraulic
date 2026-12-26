import Link from 'next/link';

export default function NotFound() {
  return <section className="sec cream nf"><div className="wrap"><p className="lab">404</p><h1>This page is not here</h1><p className="lead">It may have moved. Try our services or products, or tell us what you were looking for.</p><div className="btns"><Link className="btn" href="/">Home</Link><Link className="btn o" href="/services">Services</Link><Link className="btn o" href="/contact">Contact us</Link></div></div></section>;
}
