import { useMemo, useState } from 'react';
import { BookingForm } from './components/BookingForm';
import { ActiveTab, Header } from './components/Header';
import { SecurityRulesView } from './components/SecurityRulesView';
import { ServicesView } from './components/ServicesView';
import { TestEvidenceView } from './components/TestEvidenceView';
import { SERVICES_WORKING_CSV } from './data/csvDatasets';
import {
  ConfirmedBooking,
  clearSavedBookings,
  loadSavedBookings,
  saveBooking,
} from './utils/booking';
import { parseServicesCsv } from './utils/csvParser';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('booking');
  const [workingCsvText, setWorkingCsvText] = useState(SERVICES_WORKING_CSV);
  const [workingCsvLabel, setWorkingCsvLabel] = useState(
    'data/working/services-working.csv',
  );
  const [savedBookings, setSavedBookings] = useState<ConfirmedBooking[]>(() =>
    loadSavedBookings(),
  );

  const parsedDataset = useMemo(
    () => parseServicesCsv(workingCsvText),
    [workingCsvText],
  );

  const handleBookingConfirmed = (booking: ConfirmedBooking) => {
    const updated = saveBooking(booking);
    setSavedBookings(updated);
  };

  const handleClearBookings = () => {
    clearSavedBookings();
    setSavedBookings([]);
  };

  const handleImportCsv = (csvText: string, fileName: string) => {
    setWorkingCsvText(csvText);
    setWorkingCsvLabel(fileName);
  };

  const handleResetCsv = () => {
    setWorkingCsvText(SERVICES_WORKING_CSV);
    setWorkingCsvLabel('data/working/services-working.csv');
  };

  return (
    <div className="app-shell flex min-h-screen flex-col text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        savedCount={savedBookings.length}
      />

      <main className="flex-1">
        {activeTab === 'booking' && (
          <BookingForm
            services={parsedDataset.rows}
            onBookingConfirmed={handleBookingConfirmed}
            onViewEvidence={() => setActiveTab('evidence')}
          />
        )}

        {activeTab === 'services' && (
          <ServicesView
            activeServices={parsedDataset.rows}
            activeCsvText={workingCsvText}
            activeCsvWarnings={parsedDataset.warnings}
            activeCsvLabel={workingCsvLabel}
            onImportCsv={handleImportCsv}
            onResetCsv={handleResetCsv}
            onSelectServiceToBook={() => setActiveTab('booking')}
          />
        )}

        {activeTab === 'security' && <SecurityRulesView />}

        {activeTab === 'evidence' && (
          <TestEvidenceView
            services={parsedDataset.rows}
            savedBookings={savedBookings}
            onClearBookings={handleClearBookings}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 no-print">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:px-6 lg:px-8">
          <p>
            SWYNEX Web Development Internship · Demonstration-only service
            booking simulation
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('services')}
              className="cursor-pointer transition-colors hover:text-blue-700"
            >
              CSV Data
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className="cursor-pointer transition-colors hover:text-blue-700"
            >
              Security & Rules
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('evidence')}
              className="cursor-pointer transition-colors hover:text-blue-700"
            >
              Test Evidence
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
