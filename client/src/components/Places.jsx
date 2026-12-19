import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Alert, Badge, Button, Card, Col, Input, Label, Row, Spinner } from "reactstrap"
import { findNearbyPlaces } from "../features/placeSlice.jsx"

// Location-Based Service: the browser gives the real position, the server calculates the distances
export default function Places() {
    const dispatch = useDispatch()
    const { nearbyPlaces, location, isLoading, isError, isSuccess, message } = useSelector((state) => state.place)
    const [radius, setRadius] = useState("25")
    const [wifiOnly, setWifiOnly] = useState(false)

    const shown = nearbyPlaces.filter((p) => !wifiOnly || p.hasWifi)

    return (
        <>
            <div className="mb-4">
                <p className="side-label mb-1">STUDY SMARTER</p>
                <h2 className="fw-bold mb-0">Study Places</h2>
            </div>

            <Card className="p-3 mb-4">
                <Row className="align-items-end">
                    <Col md="4">
                        <Label for="radius">Search radius</Label>
                        <Input id="radius" type="select" value={radius} onChange={(e) => setRadius(e.target.value)}>
                            <option value="5">5 km</option>
                            <option value="10">10 km</option>
                            <option value="25">25 km</option>
                            <option value="50">50 km</option>
                            <option value="200">200 km</option>
                        </Input>
                    </Col>
                    <Col md="4">
                        <label className="mb-2 d-block">
                            <Input type="checkbox" checked={wifiOnly} onChange={(e) => setWifiOnly(e.target.checked)} className="me-2" />
                            Wi-Fi only
                        </label>
                    </Col>
                    <Col md="4">
                        <Button
                            color="primary"
                            className="w-100"
                            disabled={isLoading}
                            onClick={() => dispatch(findNearbyPlaces(Number(radius)))}
                        >
                            {isLoading ? "Locating..." : "Find study places near me"}
                        </Button>
                    </Col>
                </Row>
                {location && (
                    <p className="text-secondary small mt-3 mb-0">
                        Your position: {location.lat.toFixed(4)}, {location.lng.toFixed(4)} (±{Math.round(location.accuracy)} m)
                    </p>
                )}
            </Card>

            {isLoading && (
                <div className="text-center p-4">
                    <Spinner color="primary" />
                </div>
            )}
            {isError && <Alert color="danger">{message}</Alert>}

            {isSuccess && !isLoading && shown.length === 0 && (
                <Card className="p-5 text-center">
                    <h5>No study places within {radius} km</h5>
                    <p className="text-secondary small mb-0">Try a larger radius.</p>
                </Card>
            )}

            {shown.map((p) => (
                <Card key={p._id} className="p-3 mb-2 flex-row align-items-center">
                    <div className="flex-grow-1">
                        <div className="task-title">{p.name}</div>
                        <div className="text-secondary small">{p.address}</div>
                        <div className="small mt-1">
                            <Badge color="info" className="me-2">
                                {p.type}
                            </Badge>
                            <Badge color={p.hasWifi ? "success" : "secondary"} className="me-2">
                                {p.hasWifi ? "Wi-Fi" : "No Wi-Fi"}
                            </Badge>
                            <span className="text-secondary">★ {p.rating}</span>
                        </div>
                    </div>
                    <div className="text-end">
                        <div className="summary-number">{p.distanceKm} km</div>
                        {location && (
                            <a
                                className="small"
                                target="_blank"
                                rel="noreferrer"
                                href={`https://www.openstreetmap.org/directions?from=${location.lat},${location.lng}&to=${p.lat},${p.lng}`}
                            >
                                Directions
                            </a>
                        )}
                    </div>
                </Card>
            ))}
        </>
    )
}
