// Global filter state for persistence across renders
var _movFilterState = null;

function _saveMovFilterState() {
  var ids = ['filterMovDesde', 'filterMovHasta', 'filterMovAnio', 'filterMovMes', 'filterMovTipo', 'filterMovCuenta', 'filterMovSearch'];
  var state = {};
  ids.forEach(function(id) {
    var el = document.getElementById(id);
    if (el) state[id] = el.value;
  });
  _movFilterState = state;
}

function _restoreMovFilterState() {
  if (!_movFilterState) return false;
  var restored = false;
  for (var id in _movFilterState) {
    var el = document.getElementById(id);
    if (el && _movFilterState[id] !== undefined) {
      el.value = _movFilterState[id];
      restored = true;
    }
  }
  _movFilterState = null;
  return restored;
}

function renderMovimientos() {
  const el = document.getElementById('module-movimientos');

  // -- Load data --
  const cuentas = loadData(STORAGE_KEYS.cuentas) || [];

  // -- Cuenta options for filter --
  const cuentasActivas = cuentas.filter(c => c.activa !== false);
  const cuentaFilterOpts = cuentasActivas
    .map(c => `<option value="${c.id}">${c.nombre}</option>`)
    .join('');

  // -- Render HTML: Tabs, then Filters, KPIs, table --
  el.innerHTML = `
    <!-- Tab Bar -->
    <div class="card" style="margin-bottom:12px;padding:8px 12px;">
      <div style="display:flex;gap:8px;">
        <button id="tabMovActuales" class="btn btn-primary" style="padding:6px 16px;font-size:16px;" onclick="_switchMovTab('actuales')">
          <i class="fas fa-exchange-alt" style="margin-right:4px;"></i>Movimientos
        </button>
        <button id="tabMovHistoricos" class="btn btn-secondary" style="padding:6px 16px;font-size:16px;" onclick="_switchMovTab('historicos')">
          <i class="fas fa-history" style="margin-right:4px;"></i>Historicos
        </button>
      </div>
    </div>
    <div id="movActualesTab">
    <!-- Barra de Filtros -->
    <div class="card" style="margin-bottom:12px;padding:10px 16px;">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <input type="date" id="filterMovDesde" class="form-input" style="padding:8px 12px;font-size:17px;min-height:auto;width:130px;" onchange="filterMovimientos()">
        <input type="date" id="filterMovHasta" class="form-input" style="padding:8px 12px;font-size:17px;min-height:auto;width:130px;" onchange="filterMovimientos()">
        <select id="filterMovAnio" class="form-select" style="padding:8px 12px;font-size:17px;min-height:auto;width:90px;" onchange="filterMovimientos()">
          <option value="">Año</option>
          ${(function() { var opts = ''; var cy = new Date().getFullYear(); for (var y = cy; y >= cy - 5; y--) opts += '<option value="' + y + '">' + y + '</option>'; return opts; })()}
        </select>
        <select id="filterMovMes" class="form-select" style="padding:8px 12px;font-size:17px;min-height:auto;width:150px;" onchange="filterMovimientos()">
          <option value="">Mes</option>
          <option value="todos">Todos</option>
          <option value="01">Enero</option><option value="02">Febrero</option><option value="03">Marzo</option>
          <option value="04">Abril</option><option value="05">Mayo</option><option value="06">Junio</option>
          <option value="07">Julio</option><option value="08">Agosto</option><option value="09">Septiembre</option>
          <option value="10">Octubre</option><option value="11">Noviembre</option><option value="12">Diciembre</option>
        </select>
        <select id="filterMovTipo" class="form-select" style="padding:8px 12px;font-size:17px;min-height:auto;width:160px;" onchange="filterMovimientos()">
          <option value="" disabled selected>Tipo</option>
          <option value="todos">Todos</option>
          <option value="ingreso">Ingreso</option>
          <option value="gasto">Gasto</option>
          <option value="transferencia">Transferencia</option>
        </select>
        <select id="filterMovCuenta" class="form-select" style="padding:8px 12px;font-size:17px;min-height:auto;width:275px;" onchange="filterMovimientos()">
          <option value="">Todas las cuentas</option>
          ${cuentaFilterOpts}
        </select>
        <input type="text" id="filterMovSearch" class="form-input" placeholder="Buscar..." style="padding:8px 12px;font-size:17px;min-height:auto;flex:1;min-width:120px;" oninput="filterMovimientos()">
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <button class="btn btn-secondary" onclick="exportarMovsFiltradosExcel()" style="padding:8px 14px;font-size:17px;flex:1;min-width:70px;">
          <i class="fas fa-file-excel" style="margin-right:3px;"></i>Excel
        </button>
        <button class="btn btn-secondary" onclick="exportarMovsFiltradosPDF()" style="padding:8px 14px;font-size:17px;flex:1;min-width:60px;background:rgba(239,68,68,0.1);border-color:rgba(239,68,68,0.3);color:#ef4444;">
          <i class="fas fa-file-pdf" style="margin-right:3px;"></i>PDF
        </button>
        <button class="btn btn-secondary" onclick="openPlantillasRecurrentes()" style="padding:8px 14px;font-size:17px;flex:1;min-width:90px;">
          <i class="fas fa-sync-alt" style="margin-right:3px;"></i>Plantillas
        </button>
        <button class="btn btn-secondary" onclick="openCargaMasiva()" style="padding:8px 14px;font-size:17px;flex:1;min-width:100px;">
          <i class="fas fa-file-excel" style="margin-right:3px;"></i>Carga Masiva
        </button>
        <button class="btn btn-secondary" onclick="openPdfImport()" style="padding:8px 14px;font-size:17px;flex:1;min-width:80px;border-color:var(--accent-amber);color:var(--accent-amber);">
          <i class="fas fa-upload" style="margin-right:3px;"></i>Cargar PDF
        </button>
        <button class="btn btn-secondary" onclick="openTransferenciaModal()" style="padding:8px 14px;font-size:17px;flex:1;min-width:110px;border-color:var(--accent-purple);color:var(--accent-purple);">
          <i class="fas fa-exchange-alt" style="margin-right:3px;"></i>Transferencia
        </button>
        <button class="btn btn-secondary" onclick="cierreMensual()" style="padding:8px 14px;font-size:17px;flex:1;min-width:80px;border-color:var(--accent-green);color:var(--accent-green);">
          <i class="fas fa-calendar-check" style="margin-right:3px;"></i>Cierre
        </button>
        <button class="btn btn-primary" onclick="editMovimiento(null)" style="padding:8px 14px;font-size:17px;flex:1;min-width:80px;">
          <i class="fas fa-plus" style="margin-right:3px;"></i>Nuevo
        </button>
      </div>
    </div>

    <!-- KPI Cards (5 cards: Ingresos, Rendimientos, Gastos, Transferencias, Balance) -->
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:12px;">
      <div class="card" style="border-left:3px solid var(--accent-green);padding:12px 16px;cursor:pointer;margin-bottom:0;" onclick="mostrarDesgloseMovimientos('ingreso')">
        <div style="display:flex;align-items:center;gap:8px;">
          <i class="fas fa-arrow-down" style="color:var(--accent-green);font-size:17px;"></i>
          <span style="font-size:18px;font-weight:600;color:var(--text-muted);text-transform:uppercase;">Ingresos</span>
        </div>
        <div id="movSumIngresos" style="font-size:31px;font-weight:800;color:var(--accent-green);margin-top:4px;">$0</div>
        <div style="font-size:18px;color:var(--text-muted);margin-top:2px;">Click para desglose <i class="fas fa-chevron-right" style="font-size:10px;"></i></div>
      </div>
      <div class="card" style="border-left:3px solid var(--accent-amber);padding:12px 16px;cursor:pointer;margin-bottom:0;" onclick="mostrarDesgloseMovimientos('rendimiento')">
        <div style="display:flex;align-items:center;gap:8px;">
          <i class="fas fa-percentage" style="color:var(--accent-amber);font-size:17px;"></i>
          <span style="font-size:18px;font-weight:600;color:var(--text-muted);text-transform:uppercase;">Rendimientos</span>
        </div>
        <div id="movSumRendimientos" style="font-size:31px;font-weight:800;color:var(--accent-amber);margin-top:4px;">$0</div>
        <div style="font-size:18px;color:var(--text-muted);margin-top:2px;">Click para desglose <i class="fas fa-chevron-right" style="font-size:10px;"></i></div>
      </div>
      <div class="card" style="border-left:3px solid var(--accent-red);padding:12px 16px;cursor:pointer;margin-bottom:0;" onclick="mostrarDesgloseMovimientos('gasto')">
        <div style="display:flex;align-items:center;gap:8px;">
          <i class="fas fa-arrow-up" style="color:var(--accent-red);font-size:17px;"></i>
          <span style="font-size:18px;font-weight:600;color:var(--text-muted);text-transform:uppercase;">Gastos</span>
        </div>
        <div id="movSumGastos" style="font-size:31px;font-weight:800;color:var(--accent-red);margin-top:4px;">$0</div>
        <div style="font-size:18px;color:var(--text-muted);margin-top:2px;">Click para desglose <i class="fas fa-chevron-right" style="font-size:10px;"></i></div>
      </div>
      <div class="card" style="border-left:3px solid var(--accent-purple);padding:12px 16px;margin-bottom:0;">
        <div style="display:flex;align-items:center;gap:8px;">
          <i class="fas fa-exchange-alt" style="color:var(--accent-purple);font-size:17px;"></i>
          <span style="font-size:18px;font-weight:600;color:var(--text-muted);text-transform:uppercase;">Transferencias</span>
        </div>
        <div id="movSumTransferencias" style="font-size:31px;font-weight:800;color:var(--accent-purple);margin-top:4px;">$0</div>
        <div id="movSumTransCount" style="font-size:18px;color:var(--text-muted);margin-top:2px;">0 transferencias</div>
      </div>
      <div class="card" style="border-left:3px solid var(--accent-blue);padding:12px 16px;margin-bottom:0;">
        <div style="display:flex;align-items:center;gap:8px;">
          <i class="fas fa-balance-scale" style="color:var(--accent-blue);font-size:17px;"></i>
          <span style="font-size:18px;font-weight:600;color:var(--text-muted);text-transform:uppercase;">Balance</span>
        </div>
        <div id="movSumBalance" style="font-size:31px;font-weight:800;color:var(--accent-green);margin-top:4px;">$0</div>
        <div style="font-size:18px;color:var(--text-muted);margin-top:2px;">Ing + Rend - Gastos</div>
      </div>
    </div>

    <!-- Tabla de Movimientos -->
    <div class="card" style="padding:8px 12px;">
      <div style="overflow-x:auto;">
        <table class="data-table sortable-table" id="tablaMovimientos" style="font-size:17px;">
          <thead>
            <tr>
              <th style="width:30px;" data-no-sort="true"><input type="checkbox" id="selectAllMovs" onchange="toggleAllMovCheckboxes(this)" title="Seleccionar todos"></th>
              <th>Fecha</th>
              <th data-secondary-sort-col="3">Categoria</th>
              <th data-secondary-sort-col="2">Descripcion</th>
              <th>Cuenta</th>
              <th>Tipo</th>
              <th style="text-align:right;">Monto</th>
              <th style="text-align:center;" data-no-sort="true">Acciones</th>
            </tr>
          </thead>
          <tbody id="tbodyMovimientos">
          </tbody>
        </table>
      </div>
    </div>
    </div><!-- end movActualesTab -->
    <div id="movHistoricosTab" style="display:none;"></div>
  `;

  // Restore previous filter state if available, otherwise default to current month
  if (!_restoreMovFilterState()) {
    var nowMov = new Date();
    var elAnio = document.getElementById('filterMovAnio');
    if (elAnio) elAnio.value = String(nowMov.getFullYear());
    var elMesDef = document.getElementById('filterMovMes');
    if (elMesDef) elMesDef.value = String(nowMov.getMonth() + 1).padStart(2, '0');
  }

  // Apply filters and populate table
  filterMovimientos();

  // Enable sortable headers
  setTimeout(function() { _initSortableTables(el); }, 100);
}

/* -- Filter and render the movimientos table rows -- */
function filterMovimientos() {
  const movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  const cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  const categoriasGasto = loadData(STORAGE_KEYS.categorias_gasto) || [];
  const categoriasIngreso = loadData(STORAGE_KEYS.categorias_ingreso) || [];
  const tiposCambio = loadData(STORAGE_KEYS.tipos_cambio) || {};

  const cuentaMap = {};
  cuentas.forEach(c => { cuentaMap[c.id] = c; });
  const catMap = { 'inter_cuentas': 'Transferencias entre cuentas' };
  categoriasGasto.forEach(cat => { catMap[cat.id] = cat.nombre; });
  categoriasIngreso.forEach(cat => { catMap[cat.id] = cat.nombre; });

  // Read filter values
  const fDesde = document.getElementById('filterMovDesde') ? document.getElementById('filterMovDesde').value : '';
  const fHasta = document.getElementById('filterMovHasta') ? document.getElementById('filterMovHasta').value : '';
  const fAnio = document.getElementById('filterMovAnio') ? document.getElementById('filterMovAnio').value : '';
  const fMes = document.getElementById('filterMovMes') ? document.getElementById('filterMovMes').value : '';
  const fTipo = document.getElementById('filterMovTipo') ? document.getElementById('filterMovTipo').value : '';
  const fCuenta = document.getElementById('filterMovCuenta') ? document.getElementById('filterMovCuenta').value : '';
  const fSearch = document.getElementById('filterMovSearch') ? document.getElementById('filterMovSearch').value.toLowerCase().trim() : '';

  // Apply filters
  const filtered = movimientos.filter(m => {
    if (fDesde && m.fecha < fDesde) return false;
    if (fHasta && m.fecha > fHasta) return false;
    if (fAnio && m.fecha) {
      var movYear = m.fecha.substring(0, 4);
      if (movYear !== fAnio) return false;
    }
    if (fMes && fMes !== 'todos' && m.fecha) {
      var movMonth = m.fecha.substring(5, 7);
      if (movMonth !== fMes) return false;
    }
    if (fTipo && fTipo !== 'todos') {
      if (fTipo === 'transferencia') { if (!m.transferencia_id) return false; }
      else { if (m.tipo !== fTipo || m.transferencia_id) return false; }
    }
    if (fCuenta && m.cuenta_id !== fCuenta) return false;
    if (fSearch) {
      const desc = (m.descripcion || '').toLowerCase();
      const notas = (m.notas || '').toLowerCase();
      const cuentaNombre = (cuentaMap[m.cuenta_id] ? cuentaMap[m.cuenta_id].nombre : '').toLowerCase();
      const catNombre = (catMap[m.categoria_id] || '').toLowerCase();
      if (!desc.includes(fSearch) && !notas.includes(fSearch) && !cuentaNombre.includes(fSearch) && !catNombre.includes(fSearch)) return false;
    }
    return true;
  });

  // Sort by date descending
  filtered.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));

  // Update summary cards with filtered totals
  let sumIngresos = 0;
  let sumGastos = 0;
  let sumTransferencias = 0;
  let countTransferencias = 0;
  var transferenciasVistas = {};
  filtered.forEach(m => {
    const cuenta = cuentaMap[m.cuenta_id];
    const moneda = cuenta ? cuenta.moneda : 'MXN';
    const montoMXN = toMXN(m.monto, moneda, tiposCambio);
    if (m.transferencia_id) {
      // Each transfer has 2 movimientos (gasto + ingreso) with same transferencia_id
      // Count each unique transfer only once; use the gasto-side amount as net
      if (!transferenciasVistas[m.transferencia_id]) {
        transferenciasVistas[m.transferencia_id] = { gasto: 0, ingreso: 0, count: 0 };
      }
      transferenciasVistas[m.transferencia_id].count++;
      if (m.tipo === 'gasto') transferenciasVistas[m.transferencia_id].gasto = montoMXN;
      else if (m.tipo === 'ingreso') transferenciasVistas[m.transferencia_id].ingreso = montoMXN;
    } else {
      if (m.tipo === 'ingreso') sumIngresos += montoMXN;
      else if (m.tipo === 'gasto') sumGastos += montoMXN;
    }
  });
  // Aggregate transfer totals: count unique transfers, sum gasto-side amounts
  var tIds = Object.keys(transferenciasVistas);
  countTransferencias = tIds.length;
  tIds.forEach(function(tid) {
    // Use gasto amount if available, otherwise ingreso
    sumTransferencias += transferenciasVistas[tid].gasto || transferenciasVistas[tid].ingreso;
  });
  // Rendimientos from cierres - filtered by same date filters
  const rendimientos = loadData(STORAGE_KEYS.rendimientos) || [];
  let sumRendimientos = 0;
  rendimientos.forEach(r => {
    // Apply date filters to rendimientos
    if (fAnio && r.fecha) {
      var rYear = r.fecha.substring(0, 4);
      if (rYear !== fAnio) return;
    }
    if (fMes && fMes !== 'todos' && r.fecha) {
      var rMonth = r.fecha.substring(5, 7);
      if (rMonth !== fMes) return;
    }
    if (fDesde && r.fecha && r.fecha < fDesde) return;
    if (fHasta && r.fecha && r.fecha > fHasta) return;
    const frc = cuentaMap[r.cuenta_id];
    if (fCuenta && r.cuenta_id !== fCuenta) return;
    sumRendimientos += toMXN(r.rendimiento_monto || 0, frc ? frc.moneda : 'MXN', tiposCambio);
  });
  const sumBalance = sumIngresos + sumRendimientos - sumGastos;

  const elIngresos = document.getElementById('movSumIngresos');
  const elGastos = document.getElementById('movSumGastos');
  const elRendimientos = document.getElementById('movSumRendimientos');
  const elBalance = document.getElementById('movSumBalance');
  const elTransferencias = document.getElementById('movSumTransferencias');
  const elTransCount = document.getElementById('movSumTransCount');
  if (elIngresos) elIngresos.textContent = formatCurrencyInt(sumIngresos, 'MXN');
  if (elRendimientos) elRendimientos.textContent = formatCurrencyInt(sumRendimientos, 'MXN');
  if (elGastos) elGastos.textContent = formatCurrencyInt(sumGastos, 'MXN');
  if (elTransferencias) elTransferencias.textContent = formatCurrencyInt(sumTransferencias, 'MXN');
  if (elTransCount) elTransCount.textContent = countTransferencias + ' transferencia' + (countTransferencias !== 1 ? 's' : '');
  if (elBalance) {
    elBalance.textContent = (sumBalance >= 0 ? '+' : '') + formatCurrencyInt(sumBalance, 'MXN');
    elBalance.style.color = sumBalance >= 0 ? 'var(--text-primary)' : 'var(--accent-red)';
  }

  // Build table rows
  const tbody = document.getElementById('tbodyMovimientos');
  if (!tbody) return;

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center;padding:40px 20px;color:var(--text-muted);">
          <i class="fas fa-search" style="font-size:29px;display:block;margin-bottom:8px;opacity:0.4;"></i>
          No se encontraron movimientos con los filtros aplicados.
        </td>
      </tr>`;
    return;
  }

  // Calculate total for TOTAL row
  var totalMontoMXN = 0;
  filtered.forEach(function(m) {
    var cuenta = cuentaMap[m.cuenta_id];
    var moneda = cuenta ? cuenta.moneda : 'MXN';
    var montoMXN = toMXN(m.monto, moneda, tiposCambio);
    if (m.transferencia_id) return; // Exclude transfers from total
    if (m.tipo === 'ingreso') totalMontoMXN += montoMXN;
    else if (m.tipo === 'gasto') totalMontoMXN -= montoMXN;
  });

  tbody.innerHTML = filtered.map(m => {
    const cuenta = cuentaMap[m.cuenta_id];
    const cuentaNombre = cuenta ? cuenta.nombre : 'Desconocida';
    const moneda = cuenta ? cuenta.moneda : 'MXN';
    const catNombre = m.categoria_id ? (catMap[m.categoria_id] || '\u2014') : '\u2014';

    // Badge for tipo
    const esTransferencia = !!m.transferencia_id;
    const tipoBadgeClass = esTransferencia ? 'badge-purple' : (m.tipo === 'ingreso' ? 'badge-green' : 'badge-red');
    const tipoLabel = esTransferencia ? 'Transferencia' : (m.tipo === 'ingreso' ? 'Ingreso' : 'Gasto');

    // Monto formatting with sign and color
    const signo = m.tipo === 'ingreso' ? '+' : '-';
    const montoColor = esTransferencia ? 'var(--accent-purple)' : (m.tipo === 'ingreso' ? 'var(--text-primary)' : 'var(--accent-red)');

    // Property link badge
    const propBadge = m.propiedad_id ? '<span class="badge badge-amber" style="font-size:13px;margin-left:6px;"><i class="fas fa-building" style="margin-right:2px;"></i>Inmueble</span>' : '';
    const prestamoBadge = (m.notas && m.notas.includes('Prestamo ID:')) ? '<span class="badge badge-blue" style="font-size:13px;margin-left:6px;"><i class="fas fa-handshake" style="margin-right:2px;"></i>Pr\u00e9stamo</span>' : '';

    return `
      <tr>
        <td><input type="checkbox" class="mov-checkbox" value="${m.id}" onchange="onMovCheckboxChange()"></td>
        <td>${formatDate(m.fecha)}</td>
        <td>${catNombre}</td>
        <td style="color:var(--text-primary);font-weight:500;">${m.descripcion || '\u2014'}${propBadge}${prestamoBadge}</td>
        <td>${cuentaNombre}</td>
        <td><span class="badge ${tipoBadgeClass}">${tipoLabel}</span></td>
        <td style="text-align:right;font-weight:600;color:${montoColor};">${signo}${formatCurrencyInt(m.monto, moneda)}</td>
        <td style="text-align:center;">
          <button class="btn btn-secondary" style="padding:8px 14px;font-size:17px;margin-right:4px;" onclick="editMovimiento('${m.id}')">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn btn-danger" style="padding:8px 14px;font-size:17px;" onclick="deleteMovimiento('${m.id}')">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>`;
  }).join('') + '<tr data-sort-fixed="true" style="font-weight:700;border-top:2px solid var(--border-color);background:var(--bg-base);">' +
    '<td></td><td colspan="5" style="font-weight:700;color:var(--text-primary);">TOTAL (' + filtered.length + ' movimientos)</td>' +
    '<td style="text-align:right;font-weight:800;color:' + (totalMontoMXN >= 0 ? 'var(--text-primary)' : 'var(--accent-red)') + ';">' + (totalMontoMXN >= 0 ? '+' : '') + formatCurrencyInt(totalMontoMXN, 'MXN') + '</td>' +
    '<td></td></tr>';
}

/* -- Modal for editing a transferencia (both legs updated together) -- */
function _editTransferenciaModal(mov, movimientos) {
  var cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  var ctaOrigen = cuentas.find(function(c) { return c.id === mov.cuenta_id; }) || {};
  var contraparte = (movimientos || []).find(function(m) {
    return m.transferencia_id === mov.transferencia_id && m.id !== mov.id;
  });
  var ctaContra = contraparte ? (cuentas.find(function(c) { return c.id === contraparte.cuenta_id; }) || {}) : {};
  var formHTML =
    '<form id="formEditTransferencia" onsubmit="saveEditTransferencia(event)">' +
    '<input type="hidden" id="etTransferenciaId" value="' + (mov.transferencia_id || '') + '">' +
    '<div style="background:var(--bg-secondary);border-radius:8px;padding:12px;margin-bottom:14px;font-size:13px;color:var(--text-secondary);">' +
    '<div style="margin-bottom:4px;"><b>De:</b> ' + (ctaOrigen.nombre || '—') + '</div>' +
    '<div style="margin-bottom:4px;"><b>A:</b> ' + (ctaContra.nombre || '—') + '</div>' +
    '<div><b>Monto:</b> ' + formatCurrencyInt(mov.monto, mov.moneda || 'MXN') + '</div>' +
    '</div>' +
    '<div class="form-group"><label class="form-label">Fecha *</label>' +
    '<input type="date" id="etFecha" class="form-input" required value="' + (mov.fecha || '') + '"></div>' +
    '<div class="form-group"><label class="form-label">Notas</label>' +
    '<textarea id="etNotas" class="form-input" rows="2" style="resize:vertical;" placeholder="Notas adicionales...">' + (mov.notas || '') + '</textarea></div>' +
    '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;">' +
    '<button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>' +
    '<button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> Guardar Cambios</button>' +
    '</div></form>';
  openModal('Editar Transferencia', formHTML, { noScroll: true });
}

function saveEditTransferencia(event) {
  event.preventDefault();
  var transferenciaId = document.getElementById('etTransferenciaId').value;
  var fecha = document.getElementById('etFecha').value;
  var notas = document.getElementById('etNotas').value.trim();
  if (!fecha) { showToast('Por favor ingresa la fecha.', 'warning'); return; }
  var movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  var updated = 0;
  movimientos.forEach(function(m) {
    if (m.transferencia_id === transferenciaId) {
      m.fecha = fecha;
      m.notas = notas;
      updated++;
    }
  });
  if (updated === 0) { showToast('No se encontró la transferencia.', 'error'); return; }
  saveData(STORAGE_KEYS.movimientos, movimientos);
  closeModal();
  showToast('Transferencia actualizada (' + updated + ' movimientos).', 'success');
  renderMovimientos();
}

/* -- Open modal to create or edit a movimiento -- */
function editMovimiento(id) {
  const movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  const cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  const categoriasGasto = loadData(STORAGE_KEYS.categorias_gasto) || [];
  const categoriasIngreso = loadData(STORAGE_KEYS.categorias_ingreso) || [];

  // If editing, find existing movimiento
  let mov = null;
  if (id) {
    mov = movimientos.find(m => m.id === id);
  }

  const isEdit = !!mov;

  // Transfers have a dedicated modal — standard form cannot handle them
  if (isEdit && mov.tipo === 'transferencia') {
    _editTransferenciaModal(mov, movimientos);
    return;
  }

  const titulo = isEdit ? 'Editar Movimiento' : 'Nuevo Movimiento';

  // Build cuenta options (only active)
  const cuentaOpciones = cuentas
    .filter(c => c.activa !== false)
    .map(c => {
      const selected = mov && mov.cuenta_id === c.id ? 'selected' : '';
      return `<option value="${c.id}" ${selected}>${c.nombre} (${c.moneda})</option>`;
    }).join('');

  // Build categoria options sorted alphabetically
  const catGastoSorted = categoriasGasto.slice().sort(function(a, b) { return (a.nombre || '').localeCompare(b.nombre || ''); });
  const catIngresoSorted = categoriasIngreso.slice().sort(function(a, b) { return (a.nombre || '').localeCompare(b.nombre || ''); });
  const catGastoOpciones = catGastoSorted.map(cat => {
    const selected = mov && mov.categoria_id === cat.id ? 'selected' : '';
    return `<option value="${cat.id}" ${selected}>${cat.nombre}</option>`;
  }).join('');
  const catIngresoOpciones = catIngresoSorted.map(cat => {
    const selected = mov && mov.categoria_id === cat.id ? 'selected' : '';
    return `<option value="${cat.id}" ${selected}>${cat.nombre}</option>`;
  }).join('');

  // Default date to today
  const hoy = new Date().toISOString().split('T')[0];
  const tipoActual = isEdit ? mov.tipo : 'gasto';

  // Build propiedad options for linking gastos to properties
  const propiedades = loadData(STORAGE_KEYS.propiedades) || [];
  const propOpciones = propiedades.map(p => {
    const selected = mov && mov.propiedad_id === p.id ? 'selected' : '';
    return `<option value="${p.id}" ${selected}>${p.nombre}</option>`;
  }).join('');

  // Prestamos activos para vincular
  var _prestamosActivos = (loadData(STORAGE_KEYS.prestamos) || []).filter(function(p) { return p.estado === 'activo'; });
  var _existPrestamoId = '';
  if (isEdit && mov && mov.notas) {
    var _pm = mov.notas.match(/Prestamo ID: ([a-zA-Z0-9-]+)/);
    if (_pm) _existPrestamoId = _pm[1];
  }
  var prestamoOpciones = _prestamosActivos.map(function(p) {
    var sel = _existPrestamoId === p.id ? 'selected' : '';
    return '<option value="' + p.id + '" ' + sel + '>' + p.persona + ' (' + (p.tipo === 'otorgado' ? 'Otorgado' : 'Recibido') + ') — Saldo: ' + formatCurrencyInt(p.saldo_pendiente, p.moneda || 'MXN') + '</option>';
  }).join('');

  // Store category options for dynamic switching (base64 encoded to avoid HTML issues)
  window._movCatGastoOpts = catGastoOpciones;
  window._movCatIngresoOpts = catIngresoOpciones;
  // Store current description for edit mode pre-selection in dropdown
  window._movEditDesc = isEdit ? (mov.descripcion || '') : '';

  const formHTML = `
    <form id="formMovimiento" onsubmit="saveMovimiento(event)">
      <input type="hidden" id="movId" value="${isEdit ? mov.id : ''}">

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div class="form-group">
          <label class="form-label">Tipo *</label>
          <select id="movTipo" class="form-select" required onchange="toggleCategoriaField()">
            <option value="ingreso" ${tipoActual === 'ingreso' ? 'selected' : ''}>Ingreso</option>
            <option value="gasto" ${tipoActual === 'gasto' ? 'selected' : ''}>Gasto</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Cuenta *</label>
          <select id="movCuentaId" class="form-select" required>
            <option value="">Seleccionar cuenta...</option>
            ${cuentaOpciones}
          </select>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div class="form-group">
          <label class="form-label">Monto *</label>
          <input type="number" id="movMonto" class="form-input" required step="0.01" min="0.01"
                 value="${isEdit ? mov.monto : ''}" placeholder="0.00">
        </div>
        <div class="form-group">
          <label class="form-label">Fecha *</label>
          <input type="date" id="movFecha" class="form-input" required
                 value="${isEdit ? mov.fecha : hoy}">
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div class="form-group">
          <label class="form-label">Descripcion *</label>
          <select id="movDescripcionSelect" class="form-select" onchange="onMovDescripcionSelectChange()">
            <option value="">Cargando...</option>
          </select>
          <input type="text" id="movDescripcionNueva" class="form-input" style="margin-top:6px;display:none;"
                 placeholder="Escribe la nueva descripcion...">
        </div>
        <div class="form-group" id="movCategoriaGroup">
          <label class="form-label">Categoria</label>
          <select id="movCategoriaId" class="form-select" onchange="toggleCategoriaField();updateMovDescripcionDropdown();">
            <option value="">Sin categoria</option>
            ${tipoActual === 'gasto' ? catGastoOpciones : catIngresoOpciones}
          </select>
        </div>
      </div>

      <div class="form-group" id="movPropiedadGroup" style="display:${tipoActual === 'gasto' && propiedades.length > 0 ? 'block' : 'none'};">
        <label class="form-label"><i class="fas fa-building" style="margin-right:4px;color:var(--accent-amber);"></i>Asociar a Propiedad/Activo</label>
        <select id="movPropiedadId" class="form-select">
          <option value="">No asociar</option>
          ${propOpciones}
        </select>
        <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">Se registra como pago vinculado al inmueble</div>
      </div>

      <div class="form-group">
        <label class="form-label"><i class="fas fa-handshake" style="margin-right:4px;color:var(--accent-teal,#2aa198);"></i>Vincular a Préstamo</label>
        <select id="movPrestamoId" class="form-select">
          <option value="">No vincular</option>
          ${prestamoOpciones}
        </select>
        <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${_prestamosActivos.length === 0 ? 'No hay préstamos activos registrados' : 'Actualiza el saldo del préstamo automáticamente'}</div>
      </div>

      <div class="form-group">
        <label class="form-label">Notas</label>
        <textarea id="movNotas" class="form-input" rows="2" style="resize:vertical;"
                  placeholder="Notas adicionales...">${isEdit && mov.notas ? mov.notas : ''}</textarea>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;position:sticky;bottom:0;background:var(--bg-card);padding:10px 0 2px;border-top:1px solid var(--border-subtle);">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">
          <i class="fas fa-save"></i> ${isEdit ? 'Guardar Cambios' : 'Crear Movimiento'}
        </button>
      </div>
    </form>
  `;

  openModal(titulo, formHTML, { noScroll: true });

  // Ensure categoria field visibility matches tipo and populate description dropdown
  toggleCategoriaField();
  updateMovDescripcionDropdown();
}

/* -- Toggle categoria field based on tipo -- */
function toggleCategoriaField() {
  const tipoSelect = document.getElementById('movTipo');
  const catSelect = document.getElementById('movCategoriaId');
  const propGroup = document.getElementById('movPropiedadGroup');
  if (tipoSelect && catSelect) {
    var currentVal = catSelect.value;
    var opts = tipoSelect.value === 'gasto'
      ? (window._movCatGastoOpts || '')
      : (window._movCatIngresoOpts || '');
    catSelect.innerHTML = '<option value="">Sin categoria</option>' + opts;
    if (currentVal) catSelect.value = currentVal;
  }
  if (tipoSelect && propGroup) {
    propGroup.style.display = tipoSelect.value === 'gasto' ? 'block' : 'none';
  }
  updateMovDescripcionDropdown();
}

/* -- Populate description dropdown based on selected category -- */
function updateMovDescripcionDropdown() {
  var sel = document.getElementById('movDescripcionSelect');
  if (!sel) return;
  var catId = document.getElementById('movCategoriaId') ? document.getElementById('movCategoriaId').value : '';
  var tipo = document.getElementById('movTipo') ? document.getElementById('movTipo').value : 'gasto';
  var movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  var descsMap = {};
  movimientos.forEach(function(m) {
    if (!m.descripcion) return;
    if (m.transferencia_id) return;
    if (m.notas && m.notas.includes('Prestamo ID:')) return;
    if (m.tipo !== tipo) return;
    if (catId && m.categoria_id !== catId) return;
    descsMap[m.descripcion] = true;
  });
  var sortedDescs = Object.keys(descsMap).sort(function(a, b) { return a.localeCompare(b); });
  var currentDesc = window._movEditDesc || '';
  var inList = sortedDescs.indexOf(currentDesc) !== -1;
  var opts = '<option value="">Seleccionar descripcion...</option>';
  sortedDescs.forEach(function(d) {
    var isSelected = (currentDesc && currentDesc === d) ? ' selected' : '';
    opts += '<option value="' + d.replace(/"/g, '&quot;') + '"' + isSelected + '>' + d + '</option>';
  });
  opts += '<option value="__nueva__"' + (currentDesc && !inList ? ' selected' : '') + '>-- Nueva descripcion... --</option>';
  sel.innerHTML = opts;
  var inputNueva = document.getElementById('movDescripcionNueva');
  if (inputNueva) {
    if (currentDesc && !inList) {
      sel.value = '__nueva__';
      inputNueva.value = currentDesc;
      inputNueva.style.display = '';
    } else {
      inputNueva.style.display = 'none';
    }
  }
}

/* -- Show/hide nueva descripcion text input y auto-fill categoria -- */
function onMovDescripcionSelectChange() {
  var sel = document.getElementById('movDescripcionSelect');
  var inputNueva = document.getElementById('movDescripcionNueva');
  if (!sel || !inputNueva) return;
  if (sel.value === '__nueva__') {
    inputNueva.style.display = '';
    inputNueva.focus();
  } else {
    inputNueva.style.display = 'none';
    inputNueva.value = '';
    // Auto-fill categoria si la descripcion tiene historial
    if (sel.value) {
      var tipo = (document.getElementById('movTipo') || {}).value || 'gasto';
      var movs = loadData(STORAGE_KEYS.movimientos) || [];
      var hist = movs
        .filter(function(m) { return m.descripcion === sel.value && m.tipo === tipo && m.categoria_id; })
        .sort(function(a, b) { return (b.fecha || '').localeCompare(a.fecha || ''); });
      if (hist.length > 0) {
        var catSel = document.getElementById('movCategoriaId');
        if (catSel) catSel.value = hist[0].categoria_id;
      }
    }
  }
}

/* -- Save (create or update) a movimiento -- */
function saveMovimiento(event) {
  event.preventDefault();

  const movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  const cuentas = loadData(STORAGE_KEYS.cuentas) || [];

  const id = document.getElementById('movId').value;
  const tipo = document.getElementById('movTipo').value;
  const cuenta_id = document.getElementById('movCuentaId').value;
  const monto = parseFloat(document.getElementById('movMonto').value) || 0;
  const fecha = document.getElementById('movFecha').value;
  var _descSel = document.getElementById('movDescripcionSelect');
  var descripcion = '';
  if (_descSel) {
    if (_descSel.value === '__nueva__') {
      descripcion = (document.getElementById('movDescripcionNueva').value || '').trim();
    } else {
      descripcion = _descSel.value.trim();
    }
  }
  const categoria_id = document.getElementById('movCategoriaId') ? (document.getElementById('movCategoriaId').value || null) : null;
  const propiedad_id = tipo === 'gasto' && document.getElementById('movPropiedadId') ? (document.getElementById('movPropiedadId').value || null) : null;
  let notas = document.getElementById('movNotas').value.trim();
  const prestamo_id = document.getElementById('movPrestamoId') ? document.getElementById('movPrestamoId').value : '';

  if (!cuenta_id || !descripcion || !fecha || monto <= 0) {
    showToast('Por favor completa todos los campos obligatorios.', 'warning');
    return;
  }
  if ((tipo === 'gasto' || tipo === 'ingreso') && !categoria_id) {
    showToast('Por favor selecciona una categoría para el ' + tipo + '.', 'warning');
    return;
  }

  // Find the target cuenta
  const cuentaIdx = cuentas.findIndex(c => c.id === cuenta_id);
  if (cuentaIdx === -1) {
    showToast('La cuenta seleccionada no existe.', 'error');
    return;
  }

  // Determine moneda from cuenta
  const moneda = cuentas[cuentaIdx].moneda || 'MXN';

  if (id) {
    // -- UPDATE existing movimiento --
    const movIdx = movimientos.findIndex(m => m.id === id);
    if (movIdx === -1) {
      showToast('No se encontro el movimiento a editar.', 'error');
      return;
    }

    const oldMov = movimientos[movIdx];

    // Reverse old effect on old cuenta (ensure numeric)
    const oldCuentaIdx = cuentas.findIndex(c => c.id === oldMov.cuenta_id);
    if (oldCuentaIdx !== -1) {
      var oldSaldo = parseFloat(cuentas[oldCuentaIdx].saldo) || 0;
      if (oldMov.tipo === 'ingreso') {
        cuentas[oldCuentaIdx].saldo = oldSaldo - oldMov.monto;
      } else {
        cuentas[oldCuentaIdx].saldo = oldSaldo + oldMov.monto;
      }
    }

    // Apply new effect on new cuenta (ensure numeric)
    var newSaldo = parseFloat(cuentas[cuentaIdx].saldo) || 0;
    if (tipo === 'ingreso') {
      cuentas[cuentaIdx].saldo = newSaldo + monto;
    } else {
      cuentas[cuentaIdx].saldo = newSaldo - monto;
    }

    // Update movimiento data
    movimientos[movIdx] = {
      ...oldMov,
      tipo: tipo,
      cuenta_id: cuenta_id,
      monto: monto,
      moneda: moneda,
      fecha: fecha,
      descripcion: descripcion,
      categoria_id: categoria_id,
      propiedad_id: propiedad_id,
      notas: notas,
      updated: new Date().toISOString(),
    };

    saveData(STORAGE_KEYS.movimientos, movimientos);
    saveData(STORAGE_KEYS.cuentas, cuentas);
    showToast('Movimiento actualizado exitosamente.', 'success');
  } else {
    // -- CREATE new movimiento --
    const nuevoMov = {
      id: uuid(),
      cuenta_id: cuenta_id,
      tipo: tipo,
      monto: monto,
      moneda: moneda,
      categoria_id: categoria_id,
      propiedad_id: propiedad_id,
      descripcion: descripcion,
      fecha: fecha,
      notas: notas,
      created: new Date().toISOString(),
    };

    // Apply saldo effect (ensure saldo is numeric)
    var saldoAnterior = parseFloat(cuentas[cuentaIdx].saldo) || 0;
    if (tipo === 'ingreso') {
      cuentas[cuentaIdx].saldo = saldoAnterior + monto;
    } else {
      cuentas[cuentaIdx].saldo = saldoAnterior - monto;
    }

    movimientos.push(nuevoMov);

    // If linked to a prestamo, update its record
    if (prestamo_id) {
      var _prestamosLink = loadData(STORAGE_KEYS.prestamos) || [];
      var _pLinkIdx = _prestamosLink.findIndex(function(p) { return p.id === prestamo_id; });
      if (_pLinkIdx !== -1) {
        var _pLink = _prestamosLink[_pLinkIdx];
        if (!_pLink.pagos) _pLink.pagos = [];
        var _esAdicional = (tipo === 'gasto' && _pLink.tipo === 'otorgado') || (tipo === 'ingreso' && _pLink.tipo === 'recibido');
        _pLink.pagos.push({ id: uuid(), fecha: fecha, monto: monto, descripcion: descripcion, tipo: _esAdicional ? 'prestamo_adicional' : undefined, cuenta_destino_id: cuenta_id });
        if (_esAdicional) {
          _pLink.monto_original += monto;
          _pLink.saldo_pendiente += monto;
          if (_pLink.estado === 'pagado') _pLink.estado = 'activo';
        } else {
          _pLink.saldo_pendiente = Math.max(0, _pLink.saldo_pendiente - monto);
          if (_pLink.saldo_pendiente === 0) _pLink.estado = 'pagado';
        }
        _prestamosLink[_pLinkIdx] = _pLink;
        saveData(STORAGE_KEYS.prestamos, _prestamosLink);
        nuevoMov.notas = (notas ? notas + '\n' : '') + 'Prestamo ID: ' + prestamo_id;
      }
    }

    // If linked to a property, record the payment and update mensualidades
    if (propiedad_id) {
      var propiedades = loadData(STORAGE_KEYS.propiedades) || [];
      var propIdx = propiedades.findIndex(function(p) { return p.id === propiedad_id; });
      if (propIdx !== -1) {
        if (!propiedades[propIdx].pagos) propiedades[propIdx].pagos = [];
        propiedades[propIdx].pagos.push({
          movimiento_id: nuevoMov.id,
          fecha: fecha,
          monto: monto,
          descripcion: descripcion,
          moneda: moneda
        });

        // If preventa, increment mensualidades_pagadas
        if (propiedades[propIdx].tipo === 'preventa') {
          var pagadas = propiedades[propIdx].mensualidades_pagadas || 0;
          var totales = propiedades[propIdx].mensualidades_total || 0;
          if (pagadas < totales) {
            propiedades[propIdx].mensualidades_pagadas = pagadas + 1;
          }
        }

        saveData(STORAGE_KEYS.propiedades, propiedades);
      }
    }

    saveData(STORAGE_KEYS.movimientos, movimientos);
    saveData(STORAGE_KEYS.cuentas, cuentas);
    showToast('Movimiento creado exitosamente.' + (propiedad_id ? ' Pago registrado en propiedad.' : ''), 'success');
  }

  closeModal();
  _saveMovFilterState();
  renderMovimientos();
  updateHeaderPatrimonio();
}

/* -- Delete a movimiento (reversing saldo effect) -- */
function deleteMovimiento(id) {
  const movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  const cuentas = loadData(STORAGE_KEYS.cuentas) || [];

  const mov = movimientos.find(m => m.id === id);
  if (!mov) return;

  // Check if this movement is part of a transfer
  var contraparte = null;
  if (mov.transferencia_id) {
    contraparte = movimientos.find(function(m) {
      return m.transferencia_id === mov.transferencia_id && m.id !== id;
    });
  }

  var msgConfirm = '\u00BFEstas seguro de eliminar este movimiento?\n"' + (mov.descripcion || 'Sin descripcion') + '" por ' + formatCurrencyInt(mov.monto, mov.moneda || 'MXN');
  if (contraparte) {
    msgConfirm += '\n\nEste movimiento es parte de una transferencia. Tambien se eliminara la contraparte:\n"' + (contraparte.descripcion || 'Sin descripcion') + '" por ' + formatCurrencyInt(contraparte.monto, contraparte.moneda || 'MXN');
  }
  msgConfirm += '\n\nEsta accion revertira el efecto en el saldo de la(s) cuenta(s).';

  const confirmar = confirm(msgConfirm);
  if (!confirmar) return;

  // Reverse saldo effect on cuenta for the main movement (ensure numeric)
  const cuentaIdx = cuentas.findIndex(c => c.id === mov.cuenta_id);
  if (cuentaIdx !== -1) {
    var saldoActual = parseFloat(cuentas[cuentaIdx].saldo) || 0;
    if (mov.tipo === 'ingreso') {
      cuentas[cuentaIdx].saldo = saldoActual - mov.monto;
    } else {
      cuentas[cuentaIdx].saldo = saldoActual + mov.monto;
    }
  }

  // Reverse saldo effect for contraparte (ensure numeric)
  if (contraparte) {
    var cpCuentaIdx = cuentas.findIndex(function(c) { return c.id === contraparte.cuenta_id; });
    if (cpCuentaIdx !== -1) {
      var cpSaldo = parseFloat(cuentas[cpCuentaIdx].saldo) || 0;
      if (contraparte.tipo === 'ingreso') {
        cuentas[cpCuentaIdx].saldo = cpSaldo - contraparte.monto;
      } else {
        cuentas[cpCuentaIdx].saldo = cpSaldo + contraparte.monto;
      }
    }
  }

  saveData(STORAGE_KEYS.cuentas, cuentas);

  // Remove movimiento(s) from array
  var idsToRemove = [id];
  if (contraparte) idsToRemove.push(contraparte.id);
  var newMovimientos = movimientos.filter(function(m) { return idsToRemove.indexOf(m.id) === -1; });
  saveData(STORAGE_KEYS.movimientos, newMovimientos);

  // Also remove the transfer record if it exists
  if (mov.transferencia_id) {
    var transferencias = loadData(STORAGE_KEYS.transferencias) || [];
    var newTransferencias = transferencias.filter(function(t) { return t.id !== mov.transferencia_id; });
    saveData(STORAGE_KEYS.transferencias, newTransferencias);
  }

  showToast('Movimiento eliminado exitosamente.' + (contraparte ? ' Contraparte de transferencia tambien eliminada.' : ''), 'info');
  _saveMovFilterState();
  renderMovimientos();
  updateHeaderPatrimonio();
}

/* ============================================================
   PLANTILLAS RECURRENTES (Recurring Transaction Templates)
   ============================================================ */

/* -- Helper: check if a plantilla is due based on frequency and last applied -- */
function _plantillaEstaPendiente(p) {
  if (!p.activa) return false;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  if (!p.ultima_aplicacion) return true;

  const ultima = new Date(p.ultima_aplicacion);
  ultima.setHours(0, 0, 0, 0);

  var diasFrec = 30;
  switch (p.frecuencia) {
    case 'semanal':    diasFrec = 7;   break;
    case 'quincenal':  diasFrec = 15;  break;
    case 'mensual':    diasFrec = 30;  break;
    case 'bimestral':  diasFrec = 60;  break;
    case 'trimestral': diasFrec = 90;  break;
  }

  var diff = Math.floor((hoy - ultima) / (1000 * 60 * 60 * 24));
  return diff >= diasFrec;
}

/* -- Helper: frequency label -- */
function _frecuenciaLabel(freq) {
  var labels = {
    semanal: 'Semanal',
    quincenal: 'Quincenal',
    mensual: 'Mensual',
    bimestral: 'Bimestral',
    trimestral: 'Trimestral',
  };
  return labels[freq] || freq;
}

/* -- Open modal with list of plantillas recurrentes -- */
function openPlantillasRecurrentes() {
  const plantillas = loadData(STORAGE_KEYS.plantillas_recurrentes) || [];
  const cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  const categorias = loadData(STORAGE_KEYS.categorias_gasto) || [];

  const cuentaMap = {};
  cuentas.forEach(c => { cuentaMap[c.id] = c; });
  const catMap = {};
  categorias.forEach(cat => { catMap[cat.id] = cat.nombre; });

  // Count pending
  const pendientes = plantillas.filter(p => _plantillaEstaPendiente(p));

  var rowsHTML = '';
  if (plantillas.length === 0) {
    rowsHTML = `
      <tr>
        <td colspan="8" style="text-align:center;padding:40px 20px;color:var(--text-muted);">
          <i class="fas fa-sync-alt" style="font-size:29px;display:block;margin-bottom:8px;opacity:0.4;"></i>
          No hay plantillas recurrentes. Crea una para automatizar movimientos periodicos.
        </td>
      </tr>`;
  } else {
    rowsHTML = plantillas.map(function(p) {
      var cuenta = cuentaMap[p.cuenta_id];
      var cuentaNombre = cuenta ? cuenta.nombre : 'Desconocida';
      var catNombre = p.tipo === 'gasto' && p.categoria_id ? (catMap[p.categoria_id] || '\u2014') : '\u2014';
      var tipoBadge = p.tipo === 'ingreso' ? 'badge-green' : 'badge-red';
      var tipoLabel = p.tipo === 'ingreso' ? 'Ingreso' : 'Gasto';
      var estadoBadge = p.activa ? 'badge-green' : 'badge-red';
      var estadoLabel = p.activa ? 'Activa' : 'Inactiva';
      var pendiente = _plantillaEstaPendiente(p);
      var ultimaApl = p.ultima_aplicacion ? formatDate(p.ultima_aplicacion) : 'Nunca';

      return '<tr>' +
        '<td style="font-weight:500;color:var(--text-primary);">' + (p.nombre || '\u2014') + '</td>' +
        '<td><span class="badge ' + tipoBadge + '">' + tipoLabel + '</span></td>' +
        '<td style="text-align:right;font-weight:600;">' + formatCurrencyInt(p.monto, p.moneda || 'MXN') + '</td>' +
        '<td>' + cuentaNombre + '</td>' +
        '<td>' + _frecuenciaLabel(p.frecuencia) + ' (dia ' + p.dia_periodo + ')</td>' +
        '<td>' + ultimaApl + (pendiente ? ' <span class="badge badge-amber" style="font-size:13px;margin-left:4px;">Pendiente</span>' : '') + '</td>' +
        '<td><span class="badge ' + estadoBadge + '">' + estadoLabel + '</span></td>' +
        '<td style="text-align:center;white-space:nowrap;">' +
          '<button class="btn btn-primary" style="padding:8px 14px;font-size:17px;margin-right:4px;" onclick="aplicarPlantilla(\'' + p.id + '\')" title="Aplicar">' +
            '<i class="fas fa-play"></i>' +
          '</button>' +
          '<button class="btn btn-secondary" style="padding:8px 14px;font-size:17px;margin-right:4px;" onclick="editPlantillaRecurrente(\'' + p.id + '\')" title="Editar">' +
            '<i class="fas fa-edit"></i>' +
          '</button>' +
          '<button class="btn btn-danger" style="padding:8px 14px;font-size:17px;" onclick="deletePlantillaRecurrente(\'' + p.id + '\')" title="Eliminar">' +
            '<i class="fas fa-trash"></i>' +
          '</button>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  var contentHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:8px;">
      <div>
        <span style="font-size:16px;color:var(--text-muted);">${plantillas.length} plantilla(s) &middot; ${pendientes.length} pendiente(s)</span>
      </div>
      <div style="display:flex;gap:8px;">
        ${pendientes.length > 0 ? '<button class="btn btn-primary" onclick="aplicarTodasPendientes()" style="font-size:17px;"><i class="fas fa-play-circle" style="margin-right:4px;"></i>Aplicar Todas Pendientes (' + pendientes.length + ')</button>' : ''}
        <button class="btn btn-primary" onclick="editPlantillaRecurrente(null)" style="font-size:17px;">
          <i class="fas fa-plus" style="margin-right:4px;"></i>Nueva Plantilla
        </button>
      </div>
    </div>
    <div style="overflow-x:auto;">
      <table class="data-table sortable-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Tipo</th>
            <th style="text-align:right;">Monto</th>
            <th>Cuenta</th>
            <th>Frecuencia</th>
            <th>Ultima Aplicacion</th>
            <th>Estado</th>
            <th style="text-align:center;" data-no-sort="true">Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHTML}
        </tbody>
      </table>
    </div>
  `;

  openModal('Plantillas Recurrentes', contentHTML, 'modal-lg');
  setTimeout(function() { _initSortableTables(document.getElementById('modalBody')); }, 100);
}

/* -- Open modal to create or edit a plantilla recurrente -- */
function editPlantillaRecurrente(id) {
  const plantillas = loadData(STORAGE_KEYS.plantillas_recurrentes) || [];
  const cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  const categorias = loadData(STORAGE_KEYS.categorias_gasto) || [];

  var p = null;
  if (id) {
    p = plantillas.find(function(t) { return t.id === id; });
  }

  var isEdit = !!p;
  var titulo = isEdit ? 'Editar Plantilla Recurrente' : 'Nueva Plantilla Recurrente';

  // Build cuenta options (only active)
  var cuentaOpciones = cuentas
    .filter(function(c) { return c.activa !== false; })
    .map(function(c) {
      var selected = p && p.cuenta_id === c.id ? 'selected' : '';
      return '<option value="' + c.id + '" ' + selected + '>' + c.nombre + ' (' + c.moneda + ')</option>';
    }).join('');

  // Build categoria options
  var catOpciones = categorias.map(function(cat) {
    var selected = p && p.categoria_id === cat.id ? 'selected' : '';
    return '<option value="' + cat.id + '" ' + selected + '>' + cat.nombre + '</option>';
  }).join('');

  var tipoActual = isEdit ? p.tipo : 'gasto';
  var frecActual = isEdit ? p.frecuencia : 'mensual';

  var formHTML = `
    <form id="formPlantillaRecurrente" onsubmit="savePlantillaRecurrente(event)">
      <input type="hidden" id="plantillaId" value="${isEdit ? p.id : ''}">

      <div class="form-group">
        <label class="form-label">Nombre descriptivo *</label>
        <input type="text" id="plantillaNombre" class="form-input" required
               value="${isEdit ? (p.nombre || '') : ''}" placeholder="Ej: Renta mensual Polanco">
      </div>

      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Tipo *</label>
          <select id="plantillaTipo" class="form-select" required onchange="togglePlantillaCategoriaField()">
            <option value="ingreso" ${tipoActual === 'ingreso' ? 'selected' : ''}>Ingreso</option>
            <option value="gasto" ${tipoActual === 'gasto' ? 'selected' : ''}>Gasto</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Monto *</label>
          <input type="number" id="plantillaMonto" class="form-input" required step="0.01" min="0.01"
                 value="${isEdit ? p.monto : ''}" placeholder="0.00">
        </div>
      </div>

      <div class="grid-2">
        <div class="form-group">
          <label class="form-label">Moneda *</label>
          <select id="plantillaMoneda" class="form-select" required>
            <option value="MXN" ${isEdit && p.moneda === 'MXN' ? 'selected' : (!isEdit ? 'selected' : '')}>MXN</option>
            <option value="USD" ${isEdit && p.moneda === 'USD' ? 'selected' : ''}>USD</option>
            <option value="EUR" ${isEdit && p.moneda === 'EUR' ? 'selected' : ''}>EUR</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Cuenta *</label>
          <select id="plantillaCuentaId" class="form-select" required>
            <option value="">Seleccionar cuenta...</option>
            ${cuentaOpciones}
          </select>
        </div>
      </div>

      <div class="form-group" id="plantillaCategoriaGroup" style="display:${tipoActual === 'gasto' ? 'block' : 'none'};">
        <label class="form-label">Categoria</label>
        <select id="plantillaCategoriaId" class="form-select">
          <option value="">Sin categoria</option>
          ${catOpciones}
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Descripcion</label>
        <input type="text" id="plantillaDescripcion" class="form-input"
               value="${isEdit ? (p.descripcion || '') : ''}" placeholder="Descripcion del movimiento generado">
      </div>

      <div class="grid-3">
        <div class="form-group">
          <label class="form-label">Frecuencia *</label>
          <select id="plantillaFrecuencia" class="form-select" required>
            <option value="semanal" ${frecActual === 'semanal' ? 'selected' : ''}>Semanal</option>
            <option value="quincenal" ${frecActual === 'quincenal' ? 'selected' : ''}>Quincenal</option>
            <option value="mensual" ${frecActual === 'mensual' ? 'selected' : ''}>Mensual</option>
            <option value="bimestral" ${frecActual === 'bimestral' ? 'selected' : ''}>Bimestral</option>
            <option value="trimestral" ${frecActual === 'trimestral' ? 'selected' : ''}>Trimestral</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Dia del periodo *</label>
          <input type="number" id="plantillaDiaPeriodo" class="form-input" required min="1" max="31"
                 value="${isEdit ? p.dia_periodo : 1}" placeholder="1-31">
        </div>
        <div class="form-group">
          <label class="form-label">Activa</label>
          <select id="plantillaActiva" class="form-select">
            <option value="true" ${!isEdit || p.activa ? 'selected' : ''}>Si</option>
            <option value="false" ${isEdit && !p.activa ? 'selected' : ''}>No</option>
          </select>
        </div>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:20px;">
        <button type="button" class="btn btn-secondary" onclick="openPlantillasRecurrentes()">Cancelar</button>
        <button type="submit" class="btn btn-primary">
          <i class="fas fa-save"></i> ${isEdit ? 'Guardar Cambios' : 'Crear Plantilla'}
        </button>
      </div>
    </form>
  `;

  openModal(titulo, formHTML);
  togglePlantillaCategoriaField();
}

/* -- Toggle categoria field for plantilla form -- */
function togglePlantillaCategoriaField() {
  var tipoSelect = document.getElementById('plantillaTipo');
  var catGroup = document.getElementById('plantillaCategoriaGroup');
  if (tipoSelect && catGroup) {
    catGroup.style.display = tipoSelect.value === 'gasto' ? 'block' : 'none';
  }
}

/* -- Save (create or update) a plantilla recurrente -- */
function savePlantillaRecurrente(event) {
  event.preventDefault();

  var plantillas = loadData(STORAGE_KEYS.plantillas_recurrentes) || [];

  var id = document.getElementById('plantillaId').value;
  var nombre = document.getElementById('plantillaNombre').value.trim();
  var tipo = document.getElementById('plantillaTipo').value;
  var monto = parseFloat(document.getElementById('plantillaMonto').value) || 0;
  var moneda = document.getElementById('plantillaMoneda').value;
  var cuenta_id = document.getElementById('plantillaCuentaId').value;
  var categoria_id = tipo === 'gasto' ? (document.getElementById('plantillaCategoriaId').value || null) : null;
  var descripcion = document.getElementById('plantillaDescripcion').value.trim();
  var frecuencia = document.getElementById('plantillaFrecuencia').value;
  var dia_periodo = parseInt(document.getElementById('plantillaDiaPeriodo').value) || 1;
  var activa = document.getElementById('plantillaActiva').value === 'true';

  if (!nombre || !cuenta_id || monto <= 0) {
    showToast('Por favor completa todos los campos obligatorios.', 'warning');
    return;
  }

  if (id) {
    // Update existing
    var idx = plantillas.findIndex(function(p) { return p.id === id; });
    if (idx === -1) {
      showToast('No se encontro la plantilla a editar.', 'error');
      return;
    }
    plantillas[idx] = {
      ...plantillas[idx],
      nombre: nombre,
      tipo: tipo,
      monto: monto,
      moneda: moneda,
      cuenta_id: cuenta_id,
      categoria_id: categoria_id,
      descripcion: descripcion,
      frecuencia: frecuencia,
      dia_periodo: dia_periodo,
      activa: activa,
      updated: new Date().toISOString(),
    };
    showToast('Plantilla actualizada exitosamente.', 'success');
  } else {
    // Create new
    var nueva = {
      id: uuid(),
      nombre: nombre,
      tipo: tipo,
      monto: monto,
      moneda: moneda,
      cuenta_id: cuenta_id,
      categoria_id: categoria_id,
      descripcion: descripcion,
      frecuencia: frecuencia,
      dia_periodo: dia_periodo,
      activa: activa,
      ultima_aplicacion: null,
      created: new Date().toISOString(),
    };
    plantillas.push(nueva);
    showToast('Plantilla creada exitosamente.', 'success');
  }

  saveData(STORAGE_KEYS.plantillas_recurrentes, plantillas);
  openPlantillasRecurrentes();
}

/* -- Delete a plantilla recurrente -- */
function deletePlantillaRecurrente(id) {
  var plantillas = loadData(STORAGE_KEYS.plantillas_recurrentes) || [];
  var p = plantillas.find(function(t) { return t.id === id; });
  if (!p) return;

  var confirmar = confirm('\u00BFEstas seguro de eliminar la plantilla "' + (p.nombre || 'Sin nombre') + '"?\n\nEsta accion no afecta los movimientos ya creados.');
  if (!confirmar) return;

  var nuevas = plantillas.filter(function(t) { return t.id !== id; });
  saveData(STORAGE_KEYS.plantillas_recurrentes, nuevas);

  showToast('Plantilla eliminada exitosamente.', 'info');
  openPlantillasRecurrentes();
}

/* -- Apply a single plantilla: create a movimiento from template -- */
function aplicarPlantilla(id) {
  var plantillas = loadData(STORAGE_KEYS.plantillas_recurrentes) || [];
  var movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  var cuentas = loadData(STORAGE_KEYS.cuentas) || [];

  var pIdx = plantillas.findIndex(function(t) { return t.id === id; });
  if (pIdx === -1) {
    showToast('Plantilla no encontrada.', 'error');
    return;
  }

  var p = plantillas[pIdx];
  var hoy = new Date().toISOString().split('T')[0];

  // Find the target cuenta
  var cuentaIdx = cuentas.findIndex(function(c) { return c.id === p.cuenta_id; });
  if (cuentaIdx === -1) {
    showToast('La cuenta asociada a la plantilla no existe.', 'error');
    return;
  }

  var moneda = cuentas[cuentaIdx].moneda || p.moneda || 'MXN';

  // Create movimiento
  var nuevoMov = {
    id: uuid(),
    cuenta_id: p.cuenta_id,
    tipo: p.tipo,
    monto: p.monto,
    moneda: moneda,
    categoria_id: p.categoria_id || null,
    descripcion: p.descripcion || p.nombre,
    fecha: hoy,
    notas: 'Generado desde plantilla: ' + p.nombre,
    created: new Date().toISOString(),
  };

  // Apply saldo effect
  if (p.tipo === 'ingreso') {
    cuentas[cuentaIdx].saldo += p.monto;
  } else {
    cuentas[cuentaIdx].saldo -= p.monto;
  }

  movimientos.push(nuevoMov);

  // Update ultima_aplicacion
  plantillas[pIdx].ultima_aplicacion = new Date().toISOString();

  saveData(STORAGE_KEYS.movimientos, movimientos);
  saveData(STORAGE_KEYS.cuentas, cuentas);
  saveData(STORAGE_KEYS.plantillas_recurrentes, plantillas);

  showToast('Plantilla "' + p.nombre + '" aplicada. Movimiento creado.', 'success');
  openPlantillasRecurrentes();
  // Also refresh the movimientos table behind the modal
  if (typeof renderMovimientos === 'function') {
    _saveMovFilterState();
    setTimeout(function() { renderMovimientos(); }, 100);
  }
  if (typeof updateHeaderPatrimonio === 'function') {
    updateHeaderPatrimonio();
  }
}

/* -- Apply all pending plantillas -- */
function aplicarTodasPendientes() {
  var plantillas = loadData(STORAGE_KEYS.plantillas_recurrentes) || [];
  var movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  var cuentas = loadData(STORAGE_KEYS.cuentas) || [];

  var pendientes = plantillas.filter(function(p) { return _plantillaEstaPendiente(p); });

  if (pendientes.length === 0) {
    showToast('No hay plantillas pendientes por aplicar.', 'info');
    return;
  }

  var confirmar = confirm('\u00BFAplicar ' + pendientes.length + ' plantilla(s) pendiente(s)?\n\nSe crearan ' + pendientes.length + ' movimiento(s) con fecha de hoy.');
  if (!confirmar) return;

  var hoy = new Date().toISOString().split('T')[0];
  var aplicadas = 0;

  pendientes.forEach(function(p) {
    var cuentaIdx = cuentas.findIndex(function(c) { return c.id === p.cuenta_id; });
    if (cuentaIdx === -1) return;

    var moneda = cuentas[cuentaIdx].moneda || p.moneda || 'MXN';

    var nuevoMov = {
      id: uuid(),
      cuenta_id: p.cuenta_id,
      tipo: p.tipo,
      monto: p.monto,
      moneda: moneda,
      categoria_id: p.categoria_id || null,
      descripcion: p.descripcion || p.nombre,
      fecha: hoy,
      notas: 'Generado desde plantilla: ' + p.nombre,
      created: new Date().toISOString(),
    };

    if (p.tipo === 'ingreso') {
      cuentas[cuentaIdx].saldo += p.monto;
    } else {
      cuentas[cuentaIdx].saldo -= p.monto;
    }

    movimientos.push(nuevoMov);

    // Update ultima_aplicacion in the main array
    var mainIdx = plantillas.findIndex(function(t) { return t.id === p.id; });
    if (mainIdx !== -1) {
      plantillas[mainIdx].ultima_aplicacion = new Date().toISOString();
    }

    aplicadas++;
  });

  saveData(STORAGE_KEYS.movimientos, movimientos);
  saveData(STORAGE_KEYS.cuentas, cuentas);
  saveData(STORAGE_KEYS.plantillas_recurrentes, plantillas);

  showToast(aplicadas + ' plantilla(s) aplicada(s) exitosamente.', 'success');
  openPlantillasRecurrentes();
  if (typeof renderMovimientos === 'function') {
    _saveMovFilterState();
    setTimeout(function() { renderMovimientos(); }, 100);
  }
  if (typeof updateHeaderPatrimonio === 'function') {
    updateHeaderPatrimonio();
  }
}

/* ============================================================
   TRANSFERENCIAS (modal integrado en Movimientos)
   ============================================================ */
function openTransferenciaModal() {
  var cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  var cuentasActivas = cuentas.filter(function(c) { return c.activa !== false; });
  var cuentaOpciones = cuentasActivas.map(function(c) {
    return '<option value="' + c.id + '">' + c.nombre + ' (' + c.moneda + ')</option>';
  }).join('');

  var hoy = new Date().toISOString().split('T')[0];

  var formHTML = '<form id="formTransferenciaModal" onsubmit="executeTransferenciaModal(event)">' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
    '<div class="form-group"><label class="form-label">Cuenta Origen *</label>' +
    '<select id="tmCuentaOrigen" class="form-select" required onchange="onTransferModalChange()">' +
    '<option value="">Seleccionar cuenta...</option>' + cuentaOpciones + '</select></div>' +
    '<div class="form-group"><label class="form-label">Cuenta Destino *</label>' +
    '<select id="tmCuentaDestino" class="form-select" required onchange="onTransferModalChange()">' +
    '<option value="">Seleccionar cuenta...</option>' + cuentaOpciones + '</select></div>' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
    '<div class="form-group"><label class="form-label">Monto Origen *</label>' +
    '<input type="number" id="tmMontoOrigen" class="form-input" required step="0.01" min="0.01" placeholder="0.00" oninput="onTransferModalChange()"></div>' +
    '<div class="form-group"><label class="form-label">Fecha *</label>' +
    '<input type="date" id="tmFecha" class="form-input" required value="' + hoy + '"></div>' +
    '</div>' +
    '<div id="tmTipoCambioSection" style="display:none;">' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
    '<div class="form-group"><label class="form-label">Tipo de Cambio *</label>' +
    '<input type="number" id="tmTipoCambio" class="form-input" step="0.0001" min="0.0001" placeholder="Ej: 17.50" oninput="onTransferModalChange()"></div>' +
    '<div class="form-group"><label class="form-label">Monto Destino (calculado)</label>' +
    '<input type="text" id="tmMontoDestino" class="form-input" readonly style="background:var(--bg-base);color:var(--accent-green);font-weight:700;" placeholder="---"></div>' +
    '</div></div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
    '<div class="form-group"><label class="form-label">Motivo / Descripcion</label>' +
    '<input type="text" id="tmMotivo" class="form-input" placeholder="Ej: Inversion en CETES"></div>' +
    '<div class="form-group"><label class="form-label">Categoria</label>' +
    '<select id="tmCategoria" class="form-select"><option value="inter_cuentas" selected>Transferencias entre cuentas</option></select></div>' +
    '</div>' +
    '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:20px;">' +
    '<button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>' +
    '<button type="submit" class="btn btn-primary"><i class="fas fa-exchange-alt"></i> Transferir</button>' +
    '</div></form>';

  openModal('Nueva Transferencia', formHTML);
}

function onTransferModalChange() {
  var cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  var tiposCambio = loadData(STORAGE_KEYS.tipos_cambio) || {};
  var cuentaMap = {};
  cuentas.forEach(function(c) { cuentaMap[c.id] = c; });

  var origenId = document.getElementById('tmCuentaOrigen').value;
  var destinoId = document.getElementById('tmCuentaDestino').value;
  var tcSection = document.getElementById('tmTipoCambioSection');
  var tcInput = document.getElementById('tmTipoCambio');
  var montoDestinoInput = document.getElementById('tmMontoDestino');
  var montoOrigen = parseFloat(document.getElementById('tmMontoOrigen').value) || 0;

  if (!origenId || !destinoId) { tcSection.style.display = 'none'; return; }
  var ctaOrigen = cuentaMap[origenId];
  var ctaDestino = cuentaMap[destinoId];
  if (!ctaOrigen || !ctaDestino) { tcSection.style.display = 'none'; return; }

  if (ctaOrigen.moneda !== ctaDestino.moneda) {
    tcSection.style.display = 'block';
    if (!tcInput.value || parseFloat(tcInput.value) === 0) {
      var suggestedRate = 1;
      if (ctaOrigen.moneda === 'MXN' && ctaDestino.moneda === 'USD') suggestedRate = 1 / (tiposCambio['USD_MXN'] || 17.50);
      else if (ctaOrigen.moneda === 'USD' && ctaDestino.moneda === 'MXN') suggestedRate = tiposCambio['USD_MXN'] || 17.50;
      else if (ctaOrigen.moneda === 'MXN' && ctaDestino.moneda === 'EUR') suggestedRate = 1 / (tiposCambio['EUR_MXN'] || 19.20);
      else if (ctaOrigen.moneda === 'EUR' && ctaDestino.moneda === 'MXN') suggestedRate = tiposCambio['EUR_MXN'] || 19.20;
      tcInput.value = suggestedRate.toFixed(4);
    }
    var tc = parseFloat(tcInput.value) || 0;
    var montoDestCalc = montoOrigen * tc;
    montoDestinoInput.value = montoDestCalc > 0 ? formatCurrencyInt(montoDestCalc, ctaDestino.moneda) : '---';
  } else {
    tcSection.style.display = 'none';
  }
}

function executeTransferenciaModal(event) {
  event.preventDefault();

  var transferencias = loadData(STORAGE_KEYS.transferencias) || [];
  var movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  var cuentas = loadData(STORAGE_KEYS.cuentas) || [];

  var cuenta_origen_id = document.getElementById('tmCuentaOrigen').value;
  var cuenta_destino_id = document.getElementById('tmCuentaDestino').value;
  var monto_origen = parseFloat(document.getElementById('tmMontoOrigen').value) || 0;
  var fecha = document.getElementById('tmFecha').value;
  var descripcion = document.getElementById('tmMotivo').value.trim();

  if (!cuenta_origen_id || !cuenta_destino_id || monto_origen <= 0 || !fecha) {
    showToast('Por favor completa todos los campos obligatorios.', 'warning');
    return;
  }
  if (cuenta_origen_id === cuenta_destino_id) {
    showToast('La cuenta origen y destino no pueden ser la misma.', 'warning');
    return;
  }

  var origenIdx = cuentas.findIndex(function(c) { return c.id === cuenta_origen_id; });
  var destinoIdx = cuentas.findIndex(function(c) { return c.id === cuenta_destino_id; });
  if (origenIdx === -1 || destinoIdx === -1) {
    showToast('Una de las cuentas seleccionadas no existe.', 'error');
    return;
  }

  var ctaOrigen = cuentas[origenIdx];
  var ctaDestino = cuentas[destinoIdx];
  var monto_destino = monto_origen;
  var moneda_origen = ctaOrigen.moneda;
  var moneda_destino = ctaDestino.moneda;

  if (moneda_origen !== moneda_destino) {
    var tc = parseFloat(document.getElementById('tmTipoCambio').value) || 0;
    if (tc <= 0) { showToast('Por favor ingresa un tipo de cambio valido.', 'warning'); return; }
    monto_destino = monto_origen * tc;
  }

  var saldoRealOrigen = _calcSaldoReal(ctaOrigen);
  if (saldoRealOrigen < monto_origen) {
    var confirmar = confirm('La cuenta origen tiene un saldo de ' + formatCurrencyInt(saldoRealOrigen, moneda_origen) + ' que es menor al monto. \u00BFContinuar?');
    if (!confirmar) return;
  }

  var tmCatVal = document.getElementById('tmCategoria') ? document.getElementById('tmCategoria').value : 'inter_cuentas';
  var transId = uuid();
  transferencias.push({
    id: transId,
    cuenta_origen_id: cuenta_origen_id,
    cuenta_destino_id: cuenta_destino_id,
    monto_origen: monto_origen,
    monto_destino: monto_destino,
    moneda_origen: moneda_origen,
    moneda_destino: moneda_destino,
    fecha: fecha,
    descripcion: descripcion,
    notas: '',
    created: new Date().toISOString(),
  });

  movimientos.push({
    id: uuid(),
    cuenta_id: cuenta_origen_id,
    tipo: 'gasto',
    monto: monto_origen,
    moneda: moneda_origen,
    categoria_id: tmCatVal || null,
    descripcion: 'Transferencia a ' + ctaDestino.nombre + (descripcion ? ' - ' + descripcion : ''),
    fecha: fecha,
    notas: 'Transferencia ID: ' + transId,
    transferencia_id: transId,
    created: new Date().toISOString(),
  });

  movimientos.push({
    id: uuid(),
    cuenta_id: cuenta_destino_id,
    tipo: 'ingreso',
    monto: monto_destino,
    moneda: moneda_destino,
    categoria_id: tmCatVal || null,
    descripcion: 'Transferencia desde ' + ctaOrigen.nombre + (descripcion ? ' - ' + descripcion : ''),
    fecha: fecha,
    notas: 'Transferencia ID: ' + transId,
    transferencia_id: transId,
    created: new Date().toISOString(),
  });

  cuentas[origenIdx].saldo -= monto_origen;
  cuentas[destinoIdx].saldo += monto_destino;

  saveData(STORAGE_KEYS.transferencias, transferencias);
  saveData(STORAGE_KEYS.movimientos, movimientos);
  saveData(STORAGE_KEYS.cuentas, cuentas);

  closeModal();
  showToast('Transferencia realizada exitosamente.', 'success');
  _saveMovFilterState();
  renderMovimientos();
  updateHeaderPatrimonio();
}

/* ============================================================
   CHECKBOX SELECTION & EXPORT (PDF / Excel)
   ============================================================ */

function toggleAllMovCheckboxes(masterCb) {
  var checkboxes = document.querySelectorAll('.mov-checkbox');
  checkboxes.forEach(function(cb) { cb.checked = masterCb.checked; });
  onMovCheckboxChange();
}

function onMovCheckboxChange() {
  var checked = document.querySelectorAll('.mov-checkbox:checked');
  var bar = document.getElementById('movSelectionBar');
  if (!bar) {
    // Create selection bar
    var container = document.getElementById('module-movimientos');
    if (!container) return;
    var div = document.createElement('div');
    div.id = 'movSelectionBar';
    div.style.cssText = 'position:sticky;bottom:0;left:0;right:0;background:var(--accent-blue);color:white;padding:10px 20px;display:flex;align-items:center;justify-content:space-between;border-radius:8px;margin-top:8px;z-index:10;';
    div.innerHTML = '<span id="movSelCount" style="font-weight:700;font-size:16px;">0 seleccionados</span>' +
      '<div style="display:flex;gap:8px;">' +
      '<button class="btn" onclick="exportarSeleccionExcel()" style="background:white;color:var(--accent-blue);padding:6px 14px;font-size:17px;font-weight:600;border:none;border-radius:6px;cursor:pointer;"><i class="fas fa-file-excel" style="margin-right:4px;"></i>Excel</button>' +
      '<button class="btn" onclick="exportarSeleccionPDF()" style="background:white;color:var(--accent-blue);padding:6px 14px;font-size:17px;font-weight:600;border:none;border-radius:6px;cursor:pointer;"><i class="fas fa-file-pdf" style="margin-right:4px;"></i>PDF</button>' +
      '</div>';
    container.appendChild(div);
    bar = div;
  }
  var count = checked.length;
  if (count > 0) {
    bar.style.display = 'flex';
    document.getElementById('movSelCount').textContent = count + ' seleccionado' + (count > 1 ? 's' : '');
  } else {
    bar.style.display = 'none';
  }
}

function _getSelectedOrAllMovs() {
  var movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  var cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  var categorias = loadData(STORAGE_KEYS.categorias_gasto) || [];
  var cuentaMap = {};
  cuentas.forEach(function(c) { cuentaMap[c.id] = c; });
  var catMap = {};
  categorias.forEach(function(cat) { catMap[cat.id] = cat.nombre; });

  var checked = document.querySelectorAll('.mov-checkbox:checked');
  var selectedIds = [];
  checked.forEach(function(cb) { selectedIds.push(cb.value); });

  var list;
  if (selectedIds.length > 0) {
    list = movimientos.filter(function(m) { return selectedIds.indexOf(m.id) !== -1; });
  } else {
    // Use current filtered list from the visible table
    list = movimientos;
  }
  list = list.slice().sort(function(a, b) { return (b.fecha || '').localeCompare(a.fecha || ''); });

  return { movimientos: list, cuentaMap: cuentaMap, catMap: catMap };
}

function exportarSeleccionExcel() {
  if (typeof XLSX === 'undefined') { showToast('XLSX no esta cargada.', 'error'); return; }
  var data = _getSelectedOrAllMovs();
  var rows = data.movimientos.map(function(m) {
    var cta = data.cuentaMap[m.cuenta_id];
    return {
      'Fecha': m.fecha || '',
      'Descripcion': m.descripcion || '',
      'Tipo': m.tipo === 'ingreso' ? 'Ingreso' : 'Gasto',
      'Cuenta': cta ? cta.nombre : '',
      'Categoria': m.categoria_id ? (data.catMap[m.categoria_id] || '') : '',
      'Monto': m.monto || 0,
      'Moneda': cta ? cta.moneda : 'MXN'
    };
  });
  var wb = XLSX.utils.book_new();
  var ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Movimientos');
  XLSX.writeFile(wb, 'Movimientos_' + new Date().toISOString().slice(0, 10) + '.xlsx');
  showToast('Excel exportado con ' + rows.length + ' movimientos.', 'success');
}

function exportarSeleccionPDF() {
  _exportMovsToPDF(_getSelectedOrAllMovs(), 'Movimientos Seleccionados');
}

function exportarMovsFiltradosPDF() { exportarMovsPDF(); }

function exportarMovsPDF() {
  // Use filtered data from visible table rows (checkbox values contain IDs)
  var movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  var cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  var categorias = loadData(STORAGE_KEYS.categorias_gasto) || [];
  var cuentaMap = {};
  cuentas.forEach(function(c) { cuentaMap[c.id] = c; });
  var catMap = {};
  categorias.forEach(function(cat) { catMap[cat.id] = cat.nombre; });

  var checkboxes = document.querySelectorAll('#tablaMovimientos tbody .mov-checkbox');
  var filteredIds = [];
  checkboxes.forEach(function(cb) { filteredIds.push(cb.value); });

  var filtered;
  if (filteredIds.length > 0) {
    filtered = movimientos.filter(function(m) { return filteredIds.indexOf(m.id) !== -1; });
  } else {
    filtered = movimientos;
  }
  filtered = filtered.slice().sort(function(a, b) { return (b.fecha || '').localeCompare(a.fecha || ''); });

  _exportMovsToPDF({ movimientos: filtered, cuentaMap: cuentaMap, catMap: catMap }, 'Movimientos');
}

function _exportMovsToPDF(data, titulo) {
  if (typeof jspdf === 'undefined' && typeof window.jspdf === 'undefined') {
    showToast('jsPDF no esta cargada. Verifica tu conexion.', 'error');
    return;
  }
  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : jspdf.jsPDF;
  var doc = new jsPDF('l', 'mm', 'letter');

  // Header
  doc.setFontSize(16);
  doc.setFont(undefined, 'bold');
  doc.text('Panel Financiero MMG', 14, 15);
  doc.setFontSize(12);
  doc.setFont(undefined, 'normal');
  doc.text(titulo + ' — ' + new Date().toLocaleDateString('es-MX'), 14, 22);

  // Table
  var tableData = data.movimientos.map(function(m) {
    var cta = data.cuentaMap[m.cuenta_id];
    return [
      m.fecha || '',
      m.descripcion || '',
      m.tipo === 'ingreso' ? 'Ingreso' : 'Gasto',
      cta ? cta.nombre : '',
      m.categoria_id ? (data.catMap[m.categoria_id] || '') : '',
      (m.tipo === 'ingreso' ? '+' : '-') + formatCurrencyInt(m.monto, cta ? cta.moneda : 'MXN')
    ];
  });

  doc.autoTable({
    startY: 28,
    head: [['Fecha', 'Descripcion', 'Tipo', 'Cuenta', 'Categoria', 'Monto']],
    body: tableData,
    styles: { fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: [59, 130, 246], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    columnStyles: {
      0: { cellWidth: 22 },
      5: { halign: 'right', cellWidth: 30 }
    }
  });

  doc.save(titulo.replace(/ /g, '_') + '_' + new Date().toISOString().slice(0, 10) + '.pdf');
  showToast('PDF exportado con ' + data.movimientos.length + ' movimientos.', 'success');
}

/* ============================================================
   DESGLOSE DE RECUADROS (Ingresos / Rendimientos / Gastos)
   ============================================================ */
function mostrarDesgloseMovimientos(tipo) {
  var movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  var cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  var categoriasGasto = loadData(STORAGE_KEYS.categorias_gasto) || [];
  var categoriasIngreso = loadData(STORAGE_KEYS.categorias_ingreso) || [];
  var tiposCambio = loadData(STORAGE_KEYS.tipos_cambio) || {};
  var cuentaMap = {};
  cuentas.forEach(function(c) { cuentaMap[c.id] = c; });
  var catMap = { 'inter_cuentas': 'Transferencias entre cuentas' };
  categoriasGasto.forEach(function(cat) { catMap[cat.id] = cat.nombre; });
  categoriasIngreso.forEach(function(cat) { catMap[cat.id] = cat.nombre; });

  var titulo, color, icon, rows;

  if (tipo === 'rendimiento') {
    // Show rendimientos from cierres
    var rendimientos = loadData(STORAGE_KEYS.rendimientos) || [];
    titulo = 'Desglose de Rendimientos';
    color = 'var(--accent-amber)';
    icon = 'fa-percentage';

    // Group by cuenta
    var rendByCuenta = {};
    rendimientos.forEach(function(r) {
      var cta = cuentaMap[r.cuenta_id];
      var nombre = cta ? cta.nombre : 'Desconocida';
      if (!rendByCuenta[nombre]) rendByCuenta[nombre] = { monto: 0, count: 0 };
      var monRend = cta ? cta.moneda : 'MXN';
      var realRend = (typeof _rendReal === 'function') ? _rendReal(r) : (r.rendimiento_monto || 0);
      rendByCuenta[nombre].monto += toMXN(realRend, monRend, tiposCambio);
      rendByCuenta[nombre].count++;
    });

    var totalRend = 0;
    rows = Object.entries(rendByCuenta).sort(function(a, b) { return b[1].monto - a[1].monto; }).map(function(entry) {
      totalRend += entry[1].monto;
      var rendSign = entry[1].monto >= 0 ? '+' : '';
      var rendColor = entry[1].monto >= 0 ? 'var(--accent-amber)' : 'var(--accent-red)';
      return '<tr>' +
        '<td style="font-weight:600;color:var(--text-primary);">' + entry[0] + '</td>' +
        '<td style="text-align:center;">' + entry[1].count + ' cierre' + (entry[1].count > 1 ? 's' : '') + '</td>' +
        '<td style="text-align:right;font-weight:600;color:' + rendColor + ';">' + rendSign + formatCurrencyInt(entry[1].monto, 'MXN') + '</td>' +
      '</tr>';
    }).join('');

    var totalRendSign = totalRend >= 0 ? '+' : '';
    var totalRendColor = totalRend >= 0 ? 'var(--accent-amber)' : 'var(--accent-red)';
    rows += '<tr style="font-weight:700;border-top:2px solid var(--border-color);">' +
      '<td colspan="2">Total</td>' +
      '<td style="text-align:right;color:' + totalRendColor + ';">' + totalRendSign + formatCurrencyInt(totalRend, 'MXN') + '</td>' +
    '</tr>';

    var html = '<table class="data-table sortable-table"><thead><tr>' +
      '<th>Cuenta</th><th style="text-align:center;">Cierres</th><th style="text-align:right;">Rendimiento</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table>';

    openModal(titulo, html, { wide: true });
    setTimeout(function() { _initSortableTables(document.querySelector('.modal-content')); }, 100);
    return;
  }

  // Ingresos or Gastos
  var filterTipo = tipo; // 'ingreso' or 'gasto'
  titulo = tipo === 'ingreso' ? 'Desglose de Ingresos' : 'Desglose de Gastos';
  color = tipo === 'ingreso' ? 'var(--accent-green)' : 'var(--accent-red)';
  icon = tipo === 'ingreso' ? 'fa-arrow-down' : 'fa-arrow-up';

  var filtered = movimientos.filter(function(m) {
    return m.tipo === filterTipo && !m.transferencia_id;
  }).sort(function(a, b) { return (b.fecha || '').localeCompare(a.fecha || ''); });

  // Group by cuenta
  var byCuenta = {};
  var total = 0;
  filtered.forEach(function(m) {
    var cta = cuentaMap[m.cuenta_id];
    var nombre = cta ? cta.nombre : 'Desconocida';
    var moneda = cta ? cta.moneda : 'MXN';
    var montoMXN = toMXN(m.monto, moneda, tiposCambio);
    if (!byCuenta[nombre]) byCuenta[nombre] = { monto: 0, count: 0, saldo: 0, monedaSaldo: 'MXN' };
    byCuenta[nombre].monto += montoMXN;
    byCuenta[nombre].count++;
    if (cta) {
      byCuenta[nombre].saldo = _calcSaldoReal(cta);
      byCuenta[nombre].monedaSaldo = cta.moneda;
    }
    total += montoMXN;
  });

  rows = Object.entries(byCuenta).sort(function(a, b) { return b[1].monto - a[1].monto; }).map(function(entry) {
    var pct = total > 0 ? (entry[1].monto / total * 100).toFixed(1) : '0.0';
    return '<tr>' +
      '<td style="font-weight:600;color:var(--text-primary);">' + entry[0] + '</td>' +
      '<td style="text-align:center;">' + entry[1].count + '</td>' +
      '<td style="text-align:right;font-weight:600;color:' + color + ';">' + formatCurrencyInt(entry[1].monto, 'MXN') + '</td>' +
      '<td style="text-align:right;color:var(--text-muted);">' + pct + '%</td>' +
      '<td style="text-align:right;font-weight:600;color:var(--text-primary);">' + formatCurrencyInt(entry[1].saldo, entry[1].monedaSaldo) + '</td>' +
    '</tr>';
  }).join('');

  rows += '<tr style="font-weight:700;border-top:2px solid var(--border-color);">' +
    '<td>Total</td><td style="text-align:center;">' + filtered.length + '</td>' +
    '<td style="text-align:right;color:' + color + ';">' + formatCurrencyInt(total, 'MXN') + '</td>' +
    '<td></td><td></td>' +
  '</tr>';

  // Also show top categories for gastos
  var catSection = '';
  if (tipo === 'gasto') {
    var byCat = {};
    filtered.forEach(function(m) {
      var catNombre = m.categoria_id ? (catMap[m.categoria_id] || 'Sin categoria') : 'Sin categoria';
      var cta = cuentaMap[m.cuenta_id];
      var moneda = cta ? cta.moneda : 'MXN';
      var montoMXN = toMXN(m.monto, moneda, tiposCambio);
      if (!byCat[catNombre]) byCat[catNombre] = 0;
      byCat[catNombre] += montoMXN;
    });
    var catRows = Object.entries(byCat).sort(function(a, b) { return b[1] - a[1]; }).map(function(entry) {
      var pct = total > 0 ? (entry[1] / total * 100).toFixed(1) : '0.0';
      return '<tr>' +
        '<td style="font-weight:600;color:var(--text-primary);">' + entry[0] + '</td>' +
        '<td></td>' +
        '<td style="text-align:right;font-weight:600;color:var(--accent-red);">' + formatCurrencyInt(entry[1], 'MXN') + '</td>' +
        '<td style="text-align:right;color:var(--text-muted);">' + pct + '%</td>' +
        '<td></td>' +
      '</tr>';
    }).join('');
    // Section header row inside the same table to guarantee column alignment
    catSection = '<tr data-sort-fixed="true"><td colspan="5" style="padding-top:24px;padding-bottom:8px;border-bottom:none;"><h4 style="font-size:17px;font-weight:700;color:var(--text-primary);margin:0;"><i class="fas fa-tags" style="margin-right:6px;color:var(--accent-red);"></i>Por Categoria</h4></td></tr>' +
      '<tr data-sort-fixed="true" style="font-weight:700;font-size:14px;text-transform:uppercase;letter-spacing:0.3px;color:var(--text-muted);"><td>Categoria</td><td></td><td style="text-align:right;">Monto</td><td style="text-align:right;">%</td><td></td></tr>' +
      catRows;
  }

  var html = '<table class="data-table sortable-table" style="table-layout:fixed;width:100%;"><colgroup><col style="width:30%;"><col style="width:15%;"><col style="width:22%;"><col style="width:13%;"><col style="width:20%;"></colgroup><thead><tr>' +
    '<th>Cuenta</th><th style="text-align:center;">Movimientos</th><th style="text-align:right;">Monto</th><th style="text-align:right;">%</th><th style="text-align:right;">Saldo Actual</th>' +
    '</tr></thead><tbody>' + rows + catSection + '</tbody></table>';

  openModal(titulo, html, { wide: true });
  setTimeout(function() { _initSortableTables(document.querySelector('.modal-content')); }, 100);
}

/* ============================================================
   EXPORT FILTERED MOVIMIENTOS TO EXCEL
   ============================================================ */
function exportarMovsFiltradosExcel() {
  // Get currently visible rows from the filtered table
  var rows = document.querySelectorAll('#tablaMovimientos tbody tr');
  if (!rows || rows.length === 0) {
    showToast('No hay movimientos para exportar', 'warning');
    return;
  }

  var movimientos = loadData(STORAGE_KEYS.movimientos) || [];
  var cuentas = loadData(STORAGE_KEYS.cuentas) || [];
  var categorias = loadData(STORAGE_KEYS.categorias_gasto) || [];
  var tiposCambio = loadData(STORAGE_KEYS.tipos_cambio) || {};
  var cuentaMap = {}; cuentas.forEach(function(c) { cuentaMap[c.id] = c; });
  var catMap = {}; categorias.forEach(function(cat) { catMap[cat.id] = cat; });

  // Get filtered mov IDs from checkboxes
  var checkboxes = document.querySelectorAll('#tablaMovimientos tbody .mov-checkbox');
  var filteredIds = [];
  checkboxes.forEach(function(cb) { filteredIds.push(cb.value); });

  var filtered = movimientos.filter(function(m) { return filteredIds.indexOf(m.id) !== -1; });

  if (filtered.length === 0) {
    showToast('No hay movimientos para exportar', 'warning');
    return;
  }

  var wsData = [['Fecha', 'Descripcion', 'Tipo', 'Cuenta', 'Categoria', 'Monto', 'Moneda']];
  filtered.forEach(function(m) {
    var cta = cuentaMap[m.cuenta_id];
    var catNombre = m.categoria_id && catMap[m.categoria_id] ? catMap[m.categoria_id] : '';
    if (typeof catNombre === 'object') catNombre = catNombre.nombre || '';
    wsData.push([
      m.fecha || '',
      m.descripcion || '',
      m.tipo === 'ingreso' ? 'Ingreso' : (m.transferencia_id ? 'Transferencia' : 'Gasto'),
      cta ? cta.nombre : '',
      catNombre,
      (m.tipo === 'ingreso' ? 1 : -1) * m.monto,
      cta ? cta.moneda : 'MXN'
    ]);
  });

  var wb = XLSX.utils.book_new();
  var ws = XLSX.utils.aoa_to_sheet(wsData);
  XLSX.utils.book_append_sheet(wb, ws, 'Movimientos');
  XLSX.writeFile(wb, 'movimientos_filtrados.xlsx');
  showToast('Excel exportado con ' + filtered.length + ' movimientos');
}

/* ============================================================
   GASTOS HISTORICOS — TAB SWITCHING & CAPTURE
   ============================================================ */
var _movCurrentTab = 'actuales';

function _switchMovTab(tab) {
  _movCurrentTab = tab;
  var actualesTab = document.getElementById('movActualesTab');
  var historicosTab = document.getElementById('movHistoricosTab');
  var btnActuales = document.getElementById('tabMovActuales');
  var btnHistoricos = document.getElementById('tabMovHistoricos');
  if (!actualesTab || !historicosTab) return;
  if (tab === 'actuales') {
    actualesTab.style.display = '';
    historicosTab.style.display = 'none';
    if (btnActuales) { btnActuales.className = 'btn btn-primary'; btnActuales.style.cssText = 'padding:6px 16px;font-size:16px;'; }
    if (btnHistoricos) { btnHistoricos.className = 'btn btn-secondary'; btnHistoricos.style.cssText = 'padding:6px 16px;font-size:16px;'; }
  } else {
    actualesTab.style.display = 'none';
    historicosTab.style.display = '';
    if (btnActuales) { btnActuales.className = 'btn btn-secondary'; btnActuales.style.cssText = 'padding:6px 16px;font-size:16px;'; }
    if (btnHistoricos) { btnHistoricos.className = 'btn btn-primary'; btnHistoricos.style.cssText = 'padding:6px 16px;font-size:16px;'; }
    _renderGastosHistoricos();
  }
}

function _renderGastosHistoricos() {
  var container = document.getElementById('movHistoricosTab');
  if (!container) return;
  var gastosHist = loadData(STORAGE_KEYS.gastos_historicos) || [];
  var categorias = loadData(STORAGE_KEYS.categorias_gasto) || [];
  var catMap = {};
  categorias.forEach(function(c) { catMap[c.id] = c.nombre; });

  // Year filter options
  var years = {};
  var cy = new Date().getFullYear();
  years[cy] = true;
  gastosHist.forEach(function(g) { if (g.anio) years[g.anio] = true; });
  var yearsList = Object.keys(years).sort().reverse();
  var yearOpts = yearsList.map(function(y) { return '<option value="' + y + '">' + y + '</option>'; }).join('');

  // Get selected year
  var selYear = parseInt(document.getElementById('ghFilterAnio') ? document.getElementById('ghFilterAnio').value : cy);
  if (!selYear) selYear = cy;

  var filtered = gastosHist.filter(function(g) { return g.anio === selYear; });
  var meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  // Calculate KPIs
  var totalAnual = 0;
  var mesesConDatos = 0;
  filtered.forEach(function(g) { totalAnual += (g.monto || 0); });
  var mesesSet = {};
  filtered.forEach(function(g) { mesesSet[g.mes] = true; });
  mesesConDatos = Object.keys(mesesSet).length;
  var promMensual = mesesConDatos > 0 ? totalAnual / mesesConDatos : 0;

  // Group by month
  var byMonth = {};
  filtered.forEach(function(g) {
    if (!byMonth[g.mes]) byMonth[g.mes] = [];
    byMonth[g.mes].push(g);
  });

  // Build month grid (4 x 3)
  var gridCells = '';
  for (var m = 1; m <= 12; m++) {
    var entries = byMonth[m] || [];
    var monthTotal = 0;
    entries.forEach(function(e) { monthTotal += (e.monto || 0); });
    var hasData = entries.length > 0;
    var catNames = entries.map(function(e) { return catMap[e.categoria_id] || 'Sin cat.'; }).join(', ');
    gridCells += '<div style="background:var(--bg-base);border:1px solid var(--border-color);border-radius:10px;padding:12px;cursor:pointer;transition:border-color 0.2s;" onclick="_editGastoHistorico(null,' + selYear + ',' + m + ')" onmouseover="this.style.borderColor=\'var(--accent-blue)\'" onmouseout="this.style.borderColor=\'var(--border-color)\'">' +
      '<div style="font-size:14px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:4px;">' + meses[m-1] + '</div>' +
      (hasData
        ? '<div style="font-size:18px;font-weight:800;color:var(--accent-red);">' + formatCurrencyInt(monthTotal, 'MXN') + '</div>' +
          '<div style="font-size:13px;color:var(--text-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="' + catNames + '">' + entries.length + ' registro' + (entries.length !== 1 ? 's' : '') + '</div>'
        : '<div style="font-size:17px;color:var(--text-muted);opacity:0.5;">Sin datos</div>' +
          '<div style="font-size:20px;color:var(--accent-blue);margin-top:2px;"><i class="fas fa-plus-circle"></i></div>') +
      '</div>';
  }

  // Build detail table
  var detailRows = '';
  filtered.sort(function(a, b) { return (a.mes - b.mes) || (a.descripcion || '').localeCompare(b.descripcion || ''); });
  filtered.forEach(function(g) {
    detailRows += '<tr>' +
      '<td>' + meses[(g.mes || 1) - 1] + '</td>' +
      '<td>' + (catMap[g.categoria_id] || 'Sin categoria') + '</td>' +
      '<td style="text-align:right;font-weight:600;color:var(--accent-red);">' + formatCurrencyInt(g.monto || 0, g.moneda || 'MXN') + '</td>' +
      '<td>' + (g.moneda || 'MXN') + '</td>' +
      '<td>' + (g.descripcion || '\u2014') + '</td>' +
      '<td style="text-align:center;">' +
      '<button class="btn btn-secondary" style="padding:3px 8px;font-size:13px;margin-right:4px;" onclick="_editGastoHistorico(\'' + g.id + '\')" title="Editar"><i class="fas fa-pencil-alt"></i></button>' +
      '<button class="btn btn-secondary" style="padding:3px 8px;font-size:13px;color:var(--accent-red);" onclick="_deleteGastoHistorico(\'' + g.id + '\')" title="Eliminar"><i class="fas fa-trash"></i></button>' +
      '</td></tr>';
  });

  container.innerHTML =
    // Filter bar
    '<div class="card" style="margin-bottom:12px;padding:10px 16px;">' +
    '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
    '<select id="ghFilterAnio" class="form-select" style="padding:8px 12px;font-size:17px;min-height:auto;width:90px;" onchange="_renderGastosHistoricos()">' + yearOpts + '</select>' +
    '<div style="flex:1;"></div>' +
    '<button class="btn btn-primary" style="padding:6px 16px;font-size:16px;" onclick="_editGastoHistorico(null)"><i class="fas fa-plus" style="margin-right:4px;"></i>Nuevo Gasto Historico</button>' +
    '</div></div>' +
    // KPIs
    '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px;">' +
    '<div class="card" style="border-left:3px solid var(--accent-red);">' +
    '<div style="font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;">Total ' + selYear + '</div>' +
    '<div style="font-size:31px;font-weight:800;color:var(--accent-red);">' + formatCurrencyInt(totalAnual, 'MXN') + '</div></div>' +
    '<div class="card" style="border-left:3px solid var(--accent-amber);">' +
    '<div style="font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;">Promedio Mensual</div>' +
    '<div style="font-size:31px;font-weight:800;color:var(--accent-amber);">' + formatCurrencyInt(promMensual, 'MXN') + '</div></div>' +
    '<div class="card" style="border-left:3px solid var(--accent-blue);">' +
    '<div style="font-size:13px;font-weight:600;color:var(--text-muted);text-transform:uppercase;">Meses con Datos</div>' +
    '<div style="font-size:31px;font-weight:800;color:var(--accent-blue);">' + mesesConDatos + ' de 12</div></div>' +
    '</div>' +
    // Month grid
    '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px;">' + gridCells + '</div>' +
    // Detail table
    '<div class="card">' +
    '<div class="card-header"><span class="card-title"><i class="fas fa-list" style="margin-right:8px;color:var(--accent-red);"></i>Detalle Gastos Historicos ' + selYear + '</span></div>' +
    (filtered.length === 0
      ? '<div style="text-align:center;padding:24px;color:var(--text-muted);"><i class="fas fa-history" style="font-size:28px;display:block;margin-bottom:8px;opacity:0.4;"></i>No hay gastos historicos para ' + selYear + '.</div>'
      : '<div style="overflow-x:auto;"><table class="data-table sortable-table"><thead><tr><th>Mes</th><th>Categoria</th><th style="text-align:right;">Monto</th><th>Moneda</th><th>Descripcion</th><th style="text-align:center;">Acciones</th></tr></thead><tbody>' + detailRows + '</tbody></table></div>') +
    '</div>';

  // Set year filter value
  var selEl = document.getElementById('ghFilterAnio');
  if (selEl) selEl.value = String(selYear);
  setTimeout(function() { _initSortableTables(container); }, 100);
}

function _editGastoHistorico(id, anio, mes) {
  var gastosHist = loadData(STORAGE_KEYS.gastos_historicos) || [];
  var categorias = loadData(STORAGE_KEYS.categorias_gasto) || [];
  var existing = id ? gastosHist.find(function(g) { return g.id === id; }) : null;

  var cy = new Date().getFullYear();
  var defaultAnio = anio || (existing ? existing.anio : cy);
  var defaultMes = mes || (existing ? existing.mes : new Date().getMonth() + 1);

  var catOpciones = categorias.sort(function(a, b) { return (a.nombre || '').localeCompare(b.nombre || ''); }).map(function(c) {
    var sel = existing && existing.categoria_id === c.id ? 'selected' : '';
    return '<option value="' + c.id + '" ' + sel + '>' + c.nombre + '</option>';
  }).join('');

  var meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  var mesOpts = meses.map(function(n, i) {
    var sel = (i + 1) === defaultMes ? 'selected' : '';
    return '<option value="' + (i + 1) + '" ' + sel + '>' + n + '</option>';
  }).join('');

  var anioOpts = '';
  for (var y = cy; y >= cy - 10; y--) {
    anioOpts += '<option value="' + y + '" ' + (y === defaultAnio ? 'selected' : '') + '>' + y + '</option>';
  }

  var formHTML = '<form id="formGastoHist" onsubmit="_saveGastoHistorico(event)">' +
    '<input type="hidden" id="ghId" value="' + (existing ? existing.id : '') + '">' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
    '<div class="form-group"><label class="form-label">Año *</label><select id="ghAnio" class="form-select" required>' + anioOpts + '</select></div>' +
    '<div class="form-group"><label class="form-label">Mes *</label><select id="ghMes" class="form-select" required>' + mesOpts + '</select></div>' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
    '<div class="form-group"><label class="form-label">Monto *</label><input type="number" id="ghMonto" class="form-input" required step="0.01" min="0.01" value="' + (existing ? existing.monto : '') + '" placeholder="0.00"></div>' +
    '<div class="form-group"><label class="form-label">Moneda</label><select id="ghMoneda" class="form-select"><option value="MXN" ' + (existing && existing.moneda === 'MXN' || !existing ? 'selected' : '') + '>MXN</option><option value="USD" ' + (existing && existing.moneda === 'USD' ? 'selected' : '') + '>USD</option><option value="EUR" ' + (existing && existing.moneda === 'EUR' ? 'selected' : '') + '>EUR</option></select></div>' +
    '</div>' +
    '<div class="form-group"><label class="form-label">Categoria</label><select id="ghCategoria" class="form-select"><option value="">Sin categoria</option>' + catOpciones + '</select></div>' +
    '<div class="form-group"><label class="form-label">Descripcion</label><input type="text" id="ghDescripcion" class="form-input" value="' + (existing ? (existing.descripcion || '') : '') + '" placeholder="Descripcion del gasto..."></div>' +
    '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">' +
    '<button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>' +
    '<button type="submit" class="btn btn-primary"><i class="fas fa-save" style="margin-right:4px;"></i>' + (existing ? 'Guardar Cambios' : 'Crear Gasto') + '</button>' +
    '</div></form>';

  openModal(existing ? 'Editar Gasto Historico' : 'Nuevo Gasto Historico', formHTML);
}

function _saveGastoHistorico(event) {
  event.preventDefault();
  var gastosHist = loadData(STORAGE_KEYS.gastos_historicos) || [];
  var id = document.getElementById('ghId').value;
  var anio = parseInt(document.getElementById('ghAnio').value);
  var mes = parseInt(document.getElementById('ghMes').value);
  var monto = parseFloat(document.getElementById('ghMonto').value) || 0;
  var moneda = document.getElementById('ghMoneda').value;
  var categoria_id = document.getElementById('ghCategoria').value || null;
  var descripcion = document.getElementById('ghDescripcion').value.trim();

  if (!anio || !mes || monto <= 0) { showToast('Completa los campos obligatorios.', 'warning'); return; }

  if (id) {
    var idx = gastosHist.findIndex(function(g) { return g.id === id; });
    if (idx !== -1) {
      gastosHist[idx].anio = anio;
      gastosHist[idx].mes = mes;
      gastosHist[idx].monto = monto;
      gastosHist[idx].moneda = moneda;
      gastosHist[idx].categoria_id = categoria_id;
      gastosHist[idx].descripcion = descripcion;
    }
  } else {
    gastosHist.push({
      id: uuid(),
      anio: anio,
      mes: mes,
      monto: monto,
      moneda: moneda,
      categoria_id: categoria_id,
      descripcion: descripcion,
      created: new Date().toISOString()
    });
  }

  saveData(STORAGE_KEYS.gastos_historicos, gastosHist);
  closeModal();
  showToast(id ? 'Gasto historico actualizado.' : 'Gasto historico creado.', 'success');
  _renderGastosHistoricos();
}

function _deleteGastoHistorico(id) {
  if (!confirm('¿Eliminar este gasto historico?')) return;
  var gastosHist = loadData(STORAGE_KEYS.gastos_historicos) || [];
  gastosHist = gastosHist.filter(function(g) { return g.id !== id; });
  saveData(STORAGE_KEYS.gastos_historicos, gastosHist);
  showToast('Gasto historico eliminado.', 'info');
  _renderGastosHistoricos();
}
