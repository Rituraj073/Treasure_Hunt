export default function Door({ isOpen }) {
return (
<div className={`door ${isOpen ? 'open' : ''}`} aria-hidden>
<div className="door-left" />
<div className="door-right" />
</div>
);
}