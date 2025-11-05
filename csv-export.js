// ============================================
// CSV-EXPORT.JS
// Sistema de Exportação CSV para Simulador de Consumo
// ============================================

/**
 * Função auxiliar para formatar moeda
 */
const formatMoney = (value) => {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
};

/**
 * Função auxiliar para criar e baixar arquivo CSV
 */
function downloadCSV(content, filename) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exporta CSV do cômodo individual
 * @param {string} currentRoom - Nome do cômodo atual
 * @param {Function} gatherRows - Função que coleta os dados das linhas
 * @param {HTMLElement} tarifaInput - Input da tarifa
 */
function exportCSV(currentRoom, gatherRows, tarifaInput) {
  const rows = gatherRows();
  
  if (!rows.length) {
    alert('⚠️ Nenhum aparelho para exportar.');
    return;
  }
  
  const tarifa = Number(tarifaInput.value || 0);
  const dataAtual = new Date().toLocaleDateString('pt-BR');
  
  // Cabeçalho do relatório
  let csv = '========================================\n';
  csv += 'RELATORIO DE CONSUMO ENERGETICO\n';
  csv += '========================================\n';
  csv += `Comodo: ${currentRoom}\n`;
  csv += `Data de Emissao: ${dataAtual}\n`;
  csv += `Tarifa Aplicada: R$ ${tarifa.toFixed(3)}/kWh\n`;
  csv += '========================================\n\n';
  
  // Cabeçalho da tabela
  csv += 'Nome do Aparelho;Potencia (W);Quantidade;Horas/dia;Minutos/dia;Consumo (kWh/mes);Custo (R$/mes)\n';
  
  // Dados dos aparelhos
  let totalKwh = 0;
  rows.forEach(row => {
    const custo = (row.kwh * tarifa).toFixed(2);
    totalKwh += row.kwh;
    csv += `${row.nome};${row.potencia};${row.qtd};${row.horas};${row.minutos};${row.kwh.toFixed(2)};${custo}\n`;
  });
  
  // Linha de total
  csv += '\n========================================\n';
  const totalCusto = totalKwh * tarifa;
  csv += `TOTAL;;;;;${totalKwh.toFixed(2)};${totalCusto.toFixed(2)}\n`;
  csv += '========================================\n\n';
  
  // Estatísticas adicionais
  csv += 'ESTATISTICAS DO COMODO\n';
  csv += '----------------------------------------\n';
  csv += `Total de Aparelhos:;${rows.length}\n`;
  
  const mediaHoras = rows.length > 0 
    ? (rows.reduce((s, r) => s + (r.horas + (r.minutos / 60)), 0) / rows.length).toFixed(1)
    : 0;
  csv += `Media de Horas/dia:;${mediaHoras}\n`;
  
  const potenciaTotal = rows.reduce((s, r) => s + (r.potencia * r.qtd), 0);
  csv += `Potencia Total Instalada:;${potenciaTotal} W\n`;
  
  // Projeção anual
  csv += '\nPROJECAO ANUAL\n';
  csv += '----------------------------------------\n';
  csv += `Consumo Anual Estimado:;${(totalKwh * 12).toFixed(2)} kWh\n`;
  csv += `Custo Anual Estimado:;R$ ${(totalCusto * 12).toFixed(2)}\n`;
  
  // Aparelho de maior consumo
  if (rows.length > 0) {
    const maiorConsumo = rows.reduce((max, r) => r.kwh > max.kwh ? r : max, rows[0]);
    csv += '\nAPARELHO DE MAIOR CONSUMO\n';
    csv += '----------------------------------------\n';
    csv += `Nome:;${maiorConsumo.nome}\n`;
    csv += `Consumo:;${maiorConsumo.kwh.toFixed(2)} kWh/mes\n`;
    csv += `Custo:;R$ ${(maiorConsumo.kwh * tarifa).toFixed(2)}/mes\n`;
    csv += `Percentual do Total:;${((maiorConsumo.kwh / totalKwh) * 100).toFixed(1)}%\n`;
  }
  
  // Informações finais
  csv += '\n========================================\n';
  csv += 'Relatorio gerado pelo Simulador de Consumo\n';
  csv += 'Eletromagicos - 2025\n';
  csv += '========================================\n';
  
  // Nome do arquivo
  const nomeArquivo = `relatorio_${currentRoom.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`;
  
  // Download
  downloadCSV(csv, nomeArquivo);
  
  // Feedback visual
  console.log(`✅ CSV exportado: ${nomeArquivo}`);
}

/**
 * Exporta CSV do relatório completo (todos os cômodos)
 * @param {Function} getAllRoomsData - Função que retorna dados de todos os cômodos
 * @param {HTMLElement} tarifaInput - Input da tarifa
 */
function exportRelatorioCSV(getAllRoomsData, tarifaInput) {
  const allRooms = getAllRoomsData();
  const tarifa = Number(tarifaInput.value || 0);
  const dataAtual = new Date().toLocaleDateString('pt-BR');
  
  const totalKwhCasa = allRooms.reduce((s, d) => s + d.totalKwh, 0);
  const totalCustoCasa = totalKwhCasa * tarifa;
  const totalAparelhosCasa = allRooms.reduce((s, d) => s + d.count, 0);
  
  // Cabeçalho do relatório
  let csv = '========================================\n';
  csv += 'RELATORIO COMPLETO DE CONSUMO ENERGETICO\n';
  csv += 'ANALISE DE TODA A RESIDENCIA\n';
  csv += '========================================\n';
  csv += `Data de Emissao: ${dataAtual}\n`;
  csv += `Tarifa Aplicada: R$ ${tarifa.toFixed(3)}/kWh\n`;
  csv += `Total de Comodos: 5\n`;
  csv += `Total de Aparelhos: ${totalAparelhosCasa}\n`;
  csv += '========================================\n\n';
  
  // Resumo Geral
  csv += 'RESUMO GERAL\n';
  csv += '----------------------------------------\n';
  csv += `Consumo Total Mensal:;${totalKwhCasa.toFixed(2)} kWh\n`;
  csv += `Custo Total Mensal:;R$ ${totalCustoCasa.toFixed(2)}\n`;
  csv += `Consumo Medio Diario:;${(totalKwhCasa / 30).toFixed(2)} kWh\n`;
  csv += `Custo Medio Diario:;R$ ${(totalCustoCasa / 30).toFixed(2)}\n`;
  csv += '\nPROJECAO ANUAL\n';
  csv += `Consumo Anual Estimado:;${(totalKwhCasa * 12).toFixed(2)} kWh\n`;
  csv += `Custo Anual Estimado:;R$ ${(totalCustoCasa * 12).toFixed(2)}\n`;
  csv += '========================================\n\n';
  
  // Resumo por Cômodo
  csv += 'RESUMO POR COMODO\n';
  csv += '----------------------------------------\n';
  csv += 'Comodo;Consumo (kWh/mes);Custo (R$/mes);Percentual do Total;Qtd Aparelhos\n';
  
  allRooms.forEach(roomData => {
    const custo = (roomData.totalKwh * tarifa).toFixed(2);
    const perc = totalKwhCasa > 0 ? (roomData.totalKwh / totalKwhCasa * 100).toFixed(1) : '0.0';
    csv += `${roomData.room};${roomData.totalKwh.toFixed(2)};${custo};${perc}%;${roomData.count}\n`;
  });
  
  csv += '----------------------------------------\n';
  csv += `TOTAL;${totalKwhCasa.toFixed(2)};${totalCustoCasa.toFixed(2)};100%;${totalAparelhosCasa}\n`;
  csv += '========================================\n\n';
  
  // Detalhamento por Cômodo
  csv += 'DETALHAMENTO POR COMODO E APARELHO\n';
  csv += '========================================\n';
  
  allRooms.forEach(roomData => {
    if (roomData.rows.length > 0) {
      csv += `\n--- ${roomData.room.toUpperCase()} ---\n`;
      csv += 'Aparelho;Potencia (W);Quantidade;Horas/dia;Minutos/dia;Consumo (kWh/mes);Custo (R$/mes)\n';
      
      roomData.rows.forEach(row => {
        const custo = (row.kwh * tarifa).toFixed(2);
        csv += `${row.nome};${row.potencia};${row.qtd};${row.horas};${row.minutos};${row.kwh.toFixed(2)};${custo}\n`;
      });
      
      csv += '----------------------------------------\n';
      csv += `Subtotal ${roomData.room}:;;;;;${roomData.totalKwh.toFixed(2)};${(roomData.totalKwh * tarifa).toFixed(2)}\n`;
    } else {
      csv += `\n--- ${roomData.room.toUpperCase()} ---\n`;
      csv += 'Nenhum aparelho cadastrado\n';
    }
  });
  
  csv += '\n========================================\n\n';
  
  // Top 10 Aparelhos
  const allAparelhos = [];
  allRooms.forEach(roomData => {
    roomData.rows.forEach(row => {
      allAparelhos.push({
        nome: row.nome,
        room: roomData.room,
        potencia: row.potencia,
        horas: row.horas,
        minutos: row.minutos,
        kwh: row.kwh,
        custo: row.kwh * tarifa
      });
    });
  });
  
  allAparelhos.sort((a, b) => b.kwh - a.kwh);
  const top10 = allAparelhos.slice(0, 10);
  
  if (top10.length > 0) {
    csv += 'TOP 10 APARELHOS - MAIOR CONSUMO\n';
    csv += '----------------------------------------\n';
    csv += 'Posicao;Aparelho;Comodo;Potencia (W);Horas/dia;Consumo (kWh/mes);Custo (R$/mes);% do Total\n';
    
    top10.forEach((ap, i) => {
      const horasTotais = (ap.horas + (ap.minutos / 60)).toFixed(1);
      const percentual = totalKwhCasa > 0 ? ((ap.kwh / totalKwhCasa) * 100).toFixed(1) : '0.0';
      csv += `${i + 1};${ap.nome};${ap.room};${ap.potencia};${horasTotais};${ap.kwh.toFixed(2)};${ap.custo.toFixed(2)};${percentual}%\n`;
    });
    
    csv += '========================================\n\n';
  }
  
  // Análise e Recomendações
  csv += 'ANALISE E RECOMENDACOES\n';
  csv += '========================================\n\n';
  
  // Identificar cômodo de maior consumo
  const roomMaiorConsumo = allRooms.reduce((max, r) => r.totalKwh > max.totalKwh ? r : max, allRooms[0]);
  if (roomMaiorConsumo.totalKwh > 0) {
    csv += `COMODO DE MAIOR CONSUMO: ${roomMaiorConsumo.room}\n`;
    csv += `Consumo: ${roomMaiorConsumo.totalKwh.toFixed(2)} kWh/mes\n`;
    csv += `Percentual: ${((roomMaiorConsumo.totalKwh / totalKwhCasa) * 100).toFixed(1)}%\n\n`;
  }
  
  // Economia potencial
  const economiaPotencial = totalCustoCasa * 0.15;
  csv += 'POTENCIAL DE ECONOMIA\n';
  csv += '----------------------------------------\n';
  csv += 'Com medidas de eficiencia energetica adequadas,\n';
  csv += `e possivel economizar ate 15% do consumo total.\n\n`;
  csv += `Economia Mensal Estimada: R$ ${economiaPotencial.toFixed(2)}\n`;
  csv += `Economia Anual Estimada: R$ ${(economiaPotencial * 12).toFixed(2)}\n\n`;
  
  // Recomendações específicas
  csv += 'RECOMENDACOES ESPECIFICAS\n';
  csv += '----------------------------------------\n';
  
  const recomendacoes = [];
  
  // Verificar chuveiro elétrico
  const chuveiro = allAparelhos.find(ap => ap.nome.toLowerCase().includes('chuveiro'));
  if (chuveiro && chuveiro.kwh > 50) {
    recomendacoes.push('- Reduza o tempo de banho ou considere aquecimento solar');
  }
  
  // Verificar ar-condicionado
  const arCond = allAparelhos.find(ap => 
    ap.nome.toLowerCase().includes('ar-condicionado') || 
    ap.nome.toLowerCase().includes('ar condicionado')
  );
  if (arCond) {
    recomendacoes.push('- Configure ar-condicionado para 23-24C e use timer');
  }
  
  // Verificar geladeira
  const geladeira = allAparelhos.find(ap => ap.nome.toLowerCase().includes('geladeira'));
  if (geladeira) {
    recomendacoes.push('- Verifique vedacao da geladeira e mantenha afastada da parede');
  }
  
  // Recomendações gerais
  recomendacoes.push('- Substitua lampadas antigas por LED (economia de ate 80%)');
  recomendacoes.push('- Desligue aparelhos da tomada quando nao estiver usando');
  recomendacoes.push('- Use eletrodomesticos fora do horario de pico (18h-21h)');
  recomendacoes.push('- Mantenha equipamentos com manutencao em dia');
  
  recomendacoes.forEach(rec => {
    csv += `${rec}\n`;
  });
  
  csv += '\n========================================\n';
  csv += `TOTAL GERAL: ${totalKwhCasa.toFixed(2)} kWh | R$ ${totalCustoCasa.toFixed(2)}\n`;
  csv += '========================================\n\n';
  
  // Rodapé
  csv += 'Relatorio gerado pelo Simulador de Consumo\n';
  csv += 'Eletromagicos - Solucoes em Eficiencia Energetica\n';
  csv += `Data: ${dataAtual}\n`;
  csv += '========================================\n';
  
  // Nome do arquivo
  const nomeArquivo = `relatorio_completo_casa_${new Date().toISOString().slice(0, 10)}.csv`;
  
  // Download
  downloadCSV(csv, nomeArquivo);
  
  // Feedback visual
  console.log(`✅ Relatório CSV completo exportado: ${nomeArquivo}`);
  alert('✅ Relatório CSV completo gerado com sucesso!');
}

// ============================================
// EXPORTAÇÕES
// ============================================
// As funções já estão disponíveis globalmente
console.log('✅ csv-export.js carregado com sucesso!');