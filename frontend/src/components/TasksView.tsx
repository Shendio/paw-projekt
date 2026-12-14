import { useCallback, useEffect, useState, type SubmitEvent } from 'react';
import axios from 'axios';
import {
  Alert,
  Button,
  Card,
  Col,
  Form,
  Row,
  Table,
} from 'react-bootstrap';
import { api } from '../api/client';
import type { PaginatedTickets, Project, Ticket, TicketStatus } from '../types/api';

const PAGE_SIZE = 10;
const STATUSES: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'DONE'];

export function TasksView() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [filterProjectId, setFilterProjectId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('1');
  const [projectId, setProjectId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const res = await api.get<Project[]>('/projects');
      setProjects(res.data);
      if (res.data.length > 0) {
        setProjectId((current) => current || String(res.data[0].id));
      }
    } catch {
      setError('Nie udało się pobrać listy projektów.');
    }
  }, []);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      if (filterProjectId) {
        const res = await api.get<Ticket[]>(
          `/projects/${filterProjectId}/tickets`,
        );
        setTickets(res.data);
        setTotal(res.data.length);
      } else {
        const res = await api.get<PaginatedTickets>('/tickets', {
          params: { limit: PAGE_SIZE, offset },
        });
        setTickets(res.data.data);
        setTotal(res.data.total);
      }
      setError(null);
    } catch {
      setError('Nie udało się pobrać listy zadań.');
    } finally {
      setLoading(false);
    }
  }, [filterProjectId, offset]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const handleCreate = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await api.post('/tickets', {
        title: title.trim(),
        description: description.trim(),
        estimatedHours: Number(estimatedHours),
        projectId: Number(projectId),
      });
      setTitle('');
      setDescription('');
      setEstimatedHours('1');
      if (offset === 0) {
        await loadTickets();
      } else {
        setOffset(0);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.message;
        setError(
          Array.isArray(msg) ? msg.join(', ') : msg || 'Błąd dodawania zadania.',
        );
      } else {
        setError('Błąd dodawania zadania.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: number, status: TicketStatus) => {
    setError(null);
    try {
      await api.put(`/tickets/${id}`, { status });
      await loadTickets();
    } catch {
      setError('Nie udało się zmienić statusu zadania.');
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await api.delete(`/tickets/${id}`);
      await loadTickets();
    } catch {
      setError('Nie udało się usunąć zadania.');
    }
  };

  const handleFilterChange = (value: string) => {
    setFilterProjectId(value);
    setOffset(0);
  };

  const projectLabel = (ticket: Ticket) => {
    if (ticket.project) {
      return `${ticket.project.code} – ${ticket.project.name}`;
    }
    const found = projects.find((p) => p.id === ticket.projectId);
    return found ? `${found.code} – ${found.name}` : `#${ticket.projectId}`;
  };

  const canGoPrev = !filterProjectId && offset > 0;
  const canGoNext = !filterProjectId && offset + PAGE_SIZE < total;
  const pageInfo = filterProjectId
    ? `${tickets.length} zadań`
    : `${Math.min(offset + 1, total)}–${Math.min(offset + PAGE_SIZE, total)} z ${total}`;

  return (
    <>
      <h2 className="mb-3">Zadania</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="mb-4">
        <Card.Body>
          <Card.Title className="fs-6 mb-3">Dodaj nowe zadanie</Card.Title>
          <Form onSubmit={handleCreate}>
            <Row className="g-2 align-items-end">
              <Col md={3}>
                <Form.Label className="small mb-1">Tytuł</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="np. Naprawić paginację"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </Col>
              <Col md={3}>
                <Form.Label className="small mb-1">Opis</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Krótki opis zadania"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </Col>
              <Col md={2}>
                <Form.Label className="small mb-1">Estymacja [h]</Form.Label>
                <Form.Control
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                  required
                />
              </Col>
              <Col md={2}>
                <Form.Label className="small mb-1">Projekt</Form.Label>
                <Form.Select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  required
                  disabled={projects.length === 0}
                >
                  {projects.length === 0 ? (
                    <option value="">Brak projektów</option>
                  ) : (
                    projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} – {p.name}
                      </option>
                    ))
                  )}
                </Form.Select>
              </Col>
              <Col md={2}>
                <Button
                  type="submit"
                  variant="primary"
                  className="w-100"
                  disabled={submitting || projects.length === 0}
                >
                  {submitting ? 'Dodawanie...' : 'Dodaj'}
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      <Row className="mb-3 align-items-end g-2">
        <Col md={4}>
          <Form.Label className="small mb-1">Filtruj po projekcie</Form.Label>
          <Form.Select
            value={filterProjectId}
            onChange={(e) => handleFilterChange(e.target.value)}
          >
            <option value="">Wszystkie projekty</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} – {p.name}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col md="auto" className="ms-md-auto">
          <span className="text-muted small">{pageInfo}</span>
        </Col>
      </Row>

      {loading ? (
        <p className="text-muted">Ładowanie zadań...</p>
      ) : (
        <>
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th style={{ width: '60px' }}>ID</th>
                <th>Tytuł</th>
                <th>Projekt</th>
                <th style={{ width: '110px' }}>Estymacja</th>
                <th style={{ width: '160px' }}>Status</th>
                <th style={{ width: '110px' }}>Akcje</th>
              </tr>
            </thead>
            <tbody>
              {tickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">
                    Brak zadań. Dodaj pierwsze zadanie powyżej.
                  </td>
                </tr>
              ) : (
                tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>{ticket.id}</td>
                    <td>{ticket.title}</td>
                    <td>{projectLabel(ticket)}</td>
                    <td>{ticket.estimatedHours} h</td>
                    <td>
                      <Form.Select
                        size="sm"
                        value={ticket.status}
                        onChange={(e) =>
                          void handleStatusChange(
                            ticket.id,
                            e.target.value as TicketStatus,
                          )
                        }
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </Form.Select>
                    </td>
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => void handleDelete(ticket.id)}
                      >
                        Usuń
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>

          {!filterProjectId && (
            <div className="d-flex gap-2 justify-content-end">
              <Button
                variant="outline-secondary"
                size="sm"
                disabled={!canGoPrev}
                onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
              >
                Poprzednia
              </Button>
              <Button
                variant="outline-secondary"
                size="sm"
                disabled={!canGoNext}
                onClick={() => setOffset((o) => o + PAGE_SIZE)}
              >
                Następna
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
