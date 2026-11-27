import { useState } from "react";
import "./location-map.css"; // eigenen Stil auslagern

export default function LocationMap({ selectedLocation }) {
    const [showModal, setShowModal] = useState(false);


    const handleDoubleClick = () => {
        setShowModal(true);
    };

    const handleClose = () => {
        setShowModal(false);
    };

    const getImagePath = (selectedLocation) => {
        if (!selectedLocation?.locationMap) return null;

        console.log("location:", selectedLocation);
        return "/" + selectedLocation.locationMap.replaceAll("\\", "/");

    };


    const imagePath = getImagePath(selectedLocation) ;

    console.log("imagePath:", imagePath);
    if (!imagePath) return (
        <div style={{ textAlign: "center", color: "#aaa" }}>
            Keine Karte verfügbar
        </div>

    );

    return (
        <div style={{ textAlign: "center" }}>
            <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
                <img
                    src={imagePath}
                    alt={`Bild von ${location.questlocation}`}
                    onDoubleClick={handleDoubleClick}
                    style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",  // cover schneidet ab, contain zeigt alles
                        borderRadius: "8px",
                        cursor: "zoom-in"
                    }}
                />
            </div>
            {showModal && (
                <div className="modal-overlay" onClick={handleClose}>
                    <img
                        className="modal-image"
                        src={imagePath}
                        alt={`Bild von ${selectedLocation.questlocation}`}
                    />
                </div>
            )}
        </div>
    );
}
