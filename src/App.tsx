import React, { useState } from 'react';
import { AppMode } from './types/ebranch';
import { EBranchProvider, useEBranch } from './store/ebranchStore';
import { CustomerPortal } from './components/customer/CustomerPortal';
import { TellerWorkstation } from './components/teller/TellerWorkstation';
import { ReferenceHelpDrawer } from './components/common/ReferenceHelpDrawer';

const DigiBranchShell: React.FC = () => {
  const { batches, resetDemoData } = useEBranch();

  const [mode, setMode] = useState<AppMode>('customer');
  const [showHelp, setShowHelp] = useState(false);

  const activeTellerCount = batches.filter(
    (b) => b.status === 'aktif' || b.status === 'sebagian_diproses'
  ).length;

  return (
    <>
      {mode === 'customer' ? (
        <CustomerPortal
          activeTellerCount={activeTellerCount}
          onSwitchMode={setMode}
          onOpenHelp={() => setShowHelp(true)}
        />
      ) : (
        <TellerWorkstation
          onSwitchMode={setMode}
          onOpenHelp={() => setShowHelp(true)}
        />
      )}

      <ReferenceHelpDrawer
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
        onResetSession={resetDemoData}
      />
    </>
  );
};

export function App() {
  return (
    <EBranchProvider>
      <DigiBranchShell />
    </EBranchProvider>
  );
}

export default App;
