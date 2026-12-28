"""Run with: python scripts/test_quantum_shim.py (needs only numpy). Expected values are Qiskit's."""
from pathlib import Path
import numpy as np

exec((Path(__file__).parent.parent / "public/quantumShim.py").read_text(encoding="utf8"), globals())


def probs(n, *gates):
    qc = QuantumCircuit(n)
    for name, *args in gates:
        getattr(qc, name)(*args)
    return {k: round(v, 6) for k, v in Statevector.from_instruction(qc).probabilities_dict().items()}


# Qubit 0 is the rightmost bit, and single- and multi-qubit gates must agree on that
assert probs(2, ("x", 0)) == {"01": 1}
assert probs(2, ("h", 0), ("cx", 0, 1)) == {"00": 0.5, "11": 0.5}
assert probs(3, ("x", 0), ("cx", 0, 2)) == {"101": 1}
assert probs(2, ("x", 0), ("swap", 0, 1)) == {"10": 1}
assert probs(3, ("x", 0), ("x", 1), ("ccx", 0, 1, 2)) == {"111": 1}
assert probs(2, ("initialize", "01", [0, 1])) == {"01": 1}

# compose() must honour the qubit mapping
bell = QuantumCircuit(2)
bell.h(0)
bell.cx(0, 1)
sv = Statevector.from_instruction(QuantumCircuit(3).compose(bell, qubits=[2, 0]))
assert set(sv.probabilities_dict()) == {"000", "101"}

qc = QuantumCircuit(2)
qc.x(0)
qc.measure_all()
assert Aer.get_backend("qasm_simulator").run(qc, shots=10).result().get_counts() == {"01": 10}

rx = QuantumCircuit(1)
rx.rx(np.pi, 0)
assert np.allclose(Operator(rx).data, [[0, -1j], [-1j, 0]]) and Operator(rx).is_unitary()
assert DensityMatrix(np.eye(2) / 2).purity() == 0.5
print("quantum shim OK")
