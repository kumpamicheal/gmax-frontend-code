import "./Sidebar.css";
// Sidebar.jsx
export default function Sidebar({ open, setOpen, setActivePage }) {
    return (
        <>
            <div className={`sidebar ${open ? "open" : ""}`}>
                <ul className="sidebar-menu">
                    <li onClick={() => { setActivePage("home"); setOpen(false); }}>Home</li>
                    <li onClick={() => { setActivePage("movies"); setOpen(false); }}>Movies</li>
                    <li onClick={() => { setActivePage("series"); setOpen(false); }}>Series</li>
                </ul>
            </div>

            {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)}></div>}
        </>
    );
}
