import { Container, Nav, Navbar } from 'react-bootstrap';

export type ActiveTab = 'tickets' | 'projects';

interface AppNavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export function AppNavbar({ activeTab, onSelectTab }: AppNavbarProps) {
  return (
    <Navbar bg="dark" variant="dark" expand="sm" className="mb-4">
      <Container>
        <Navbar.Brand role="button" onClick={() => onSelectTab('projects')}>
          IssueTrack
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navbar" />
        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            <Nav.Link
              active={activeTab === 'projects'}
              onClick={() => onSelectTab('projects')}
            >
              Projekty
            </Nav.Link>
            <Nav.Link
              active={activeTab === 'tickets'}
              onClick={() => onSelectTab('tickets')}
            >
              Zadania
            </Nav.Link>
          </Nav>
          <Navbar.Text className="text-light small">
            Prototyp (MANAGER)
          </Navbar.Text>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
