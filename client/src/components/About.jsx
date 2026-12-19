import { Card, Col, Row, Table } from "reactstrap"
import { aiUsage, developers, references } from "../data/aboutData.js"

export default function About() {
    return (
        <div>
            <p className="text-secondary">
                Taskcy was built for CSSE4103 – Full Stack Web Development using the MERN stack with Redux Toolkit.
            </p>

            <Row>
                {developers.map((d) => (
                    <Col md="6" key={d.name} className="mb-3">
                        <Card className="p-3 h-100">
                            <div className="d-flex align-items-center mb-2">
                                <div className="avatar me-3">{d.name.replace("[", "")[0]}</div>
                                <div>
                                    <b className="d-block">{d.name}</b>
                                    <small className="text-secondary">{d.role}</small>
                                </div>
                            </div>
                            <small className="text-secondary">Modules owned</small>
                            <p className="mb-0">{d.modules}</p>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Card className="p-3 mb-3">
                <h5>AI tools used</h5>
                <Table borderless responsive className="mb-0">
                    <thead>
                        <tr>
                            <th>Tool</th>
                            <th>Purpose</th>
                            <th>Est. % AI-assisted</th>
                        </tr>
                    </thead>
                    <tbody>
                        {aiUsage.map((a) => (
                            <tr key={a.tool}>
                                <td>{a.tool}</td>
                                <td>{a.purpose}</td>
                                <td>{a.estimate}</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Card>

            <Card className="p-3">
                <h5>External references</h5>
                <ul className="mb-0">
                    {references.map((r) => (
                        <li key={r.url}>
                            <a href={r.url} target="_blank" rel="noreferrer">
                                {r.name}
                            </a>
                        </li>
                    ))}
                </ul>
            </Card>
        </div>
    )
}
