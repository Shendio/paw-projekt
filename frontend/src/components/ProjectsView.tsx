import { useCallback, useEffect, useState, type SubmitEvent } from 'react';
import axios from 'axios';
import { Alert, Badge, Button, Card, Col, Form, Row, Table } from 'react-bootstrap';
import { api } from '../api/client';
import type { Project } from '../types/api';

export function ProjectsView() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [maxHours, setMaxHours] = useState('40');
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const res = await api.get<Project[]>('/projects');
      setProjects(res.data);
      setError(null);
    } catch {
      setError('Nie udało się pobrać listy projektów.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const handleCreate = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await api.post('/projects', {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        maxHours: Number(maxHours),
      });
      setName('');
      setCode('');
      setMaxHours('40');
      await loadProjects();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.message;
        setError(
          Array.isArray(msg) ? msg.join(', ') : msg || 'Błąd dodawania projektu.',
        );
      } else {
        setError('Błąd dodawania projektu.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await api.delete(`/projects/${id}`);
      await loadProjects();
    } catch {
      setError(
        'Nie udało się usunąć projektu (upewnij się, że nie ma przypisanych zadań).',
      );
    }
  };

  return (
    <>
      <h2 className="mb-3">Projekty</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="mb-4">
        <Card.Body>
          <Card.Title className="fs-6 mb-3">Dodaj nowy projekt</Card.Title>
          <Form onSubmit={handleCreate}>
            <Row className="g-2 align-items-end">
              <Col md={5}>
                <Form.Label className="small mb-1">Nazwa projektu</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="np. IssueTrack Core"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Col>
              <Col md={3}>
                <Form.Label className="small mb-1">Kod</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="np. CORE"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
              </Col>
              <Col md={2}>
                <Form.Label className="small mb-1">Budżet (h)</Form.Label>
                <Form.Control
                  type="number"
                  min={1}
                  value={maxHours}
                  onChange={(e) => setMaxHours(e.target.value)}
                  required
                />
              </Col>
              <Col md={2}>
                <Button
                  type="submit"
                  variant="primary"
                  className="w-100"
                  disabled={submitting}
                >
                  {submitting ? 'Dodawanie...' : 'Dodaj'}
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {loading ? (
        <p className="text-muted">Ładowanie projektów...</p>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Kod</th>
              <th>Nazwa</th>
              <th>Budżet godzinowy</th>
              <th>Liczba zadań</th>
              <th style={{ width: '110px' }}>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">
                  Brak projektów. Dodaj pierwszy projekt powyżej.
                </td>
              </tr>
            ) : (
              projects.map((project) => {
                const usedHours = (project.tickets ?? []).reduce(
                  (sum, t) => sum + t.estimatedHours,
                  0,
                );
                return (
                  <tr key={project.id}>
                    <td>
                      <Badge bg="secondary">{project.code}</Badge>
                    </td>
                    <td>{project.name}</td>
                    <td>
                      {usedHours} / {project.maxHours} h
                    </td>
                    <td>{project.tickets?.length ?? 0}</td>
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => void handleDelete(project.id)}
                      >
                        Usuń
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
      )}
    </>
  );
}
