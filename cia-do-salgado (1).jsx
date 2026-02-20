import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingCart, 
  Plus, 
  FileText, 
  CheckCircle, 
  Clock, 
  Trash2, 
  History, 
  CreditCard,
  TrendingDown,
  BarChart2,
  Phone,
  MapPin,
  Check,
  ArrowUpRight,
  ArrowDownRight,
  X,
  MessageCircle,
  Download,
  Send,
  ChevronLeft,
  ChevronRight,
  Calendar
} from 'lucide-react';

// Cores baseadas no Logo da Cia do Salgado
const COLORS = {
  primary: '#88D1D1', 
  text: '#7D6E65',    
  bg: '#F4F9F9'       
};

const STATUS_COLORS = {
  'Orçamento': 'bg-gray-100 text-gray-500',
  'Pendente': 'bg-yellow-100 text-yellow-600',
  'Aprovado': 'bg-blue-100 text-blue-600',
  'Pago': 'bg-green-100 text-green-600',
  'Entregue': 'bg-purple-100 text-purple-600',
  'Cancelado': 'bg-red-100 text-red-600'
};

// Dados de exemplo para preview
const SAMPLE_PRODUCTS = [
  { id: '1', nome: 'Coxinha de Frango', precoCento: 85.00, estoque: 350 },
  { id: '2', nome: 'Bolinha de Queijo', precoCento: 90.00, estoque: 280 },
  { id: '3', nome: 'Kibe', precoCento: 95.00, estoque: 45 },
  { id: '4', nome: 'Risole de Palmito', precoCento: 100.00, estoque: 200 },
  { id: '5', nome: 'Empada de Camarão', precoCento: 120.00, estoque: 150 },
];

const SAMPLE_CLIENTS = [
  { id: '1', nome: 'Bar do Zé', documento: '12.345.678/0001-90', telefone: '11999991234', endereco: 'Rua das Flores, 123 - Centro', ciclo: 'Semanal' },
  { id: '2', nome: 'Lanchonete Boa Vista', documento: '98.765.432/0001-10', telefone: '11988885678', endereco: 'Av. Brasil, 456 - Jardim', ciclo: 'Quinzenal' },
  { id: '3', nome: 'Padaria Pão Quente', documento: '11.222.333/0001-44', telefone: '11977779012', endereco: 'Rua São Paulo, 789 - Vila Nova', ciclo: 'Semanal' },
];

const SAMPLE_ORDERS = [
  { id: '1', clientId: '1', items: [{ productId: '1', quantidade: 200 }, { productId: '2', quantidade: 100 }], status: 'Pendente', data: '19/02/2026', timestamp: Date.now() - 86400000 },
  { id: '2', clientId: '2', items: [{ productId: '3', quantidade: 150 }, { productId: '4', quantidade: 100 }], status: 'Pago', data: '18/02/2026', timestamp: Date.now() - 172800000, dataPagamentoReal: '19/02/2026' },
  { id: '3', clientId: '3', items: [{ productId: '1', quantidade: 300 }, { productId: '5', quantidade: 50 }], status: 'Pendente', data: '17/02/2026', timestamp: Date.now() - 259200000 },
];

const SAMPLE_EXPENSES = [
  { id: '1', fornecedor: 'Distribuidora ABC', insumo: 'Farinha de Trigo 25kg', valor: 89.90, dataPagamento: '20/02/2026', pago: false, timestamp: Date.now() },
  { id: '2', fornecedor: 'Frigorífico Central', insumo: 'Frango Desfiado 5kg', valor: 125.00, dataPagamento: '18/02/2026', pago: true, timestamp: Date.now() - 172800000 },
  { id: '3', fornecedor: 'Embalagens Express', insumo: 'Caixas Térmicas 100un', valor: 250.00, dataPagamento: '22/02/2026', pago: false, timestamp: Date.now() - 86400000 },
];

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [clients, setClients] = useState(SAMPLE_CLIENTS);
  const [orders, setOrders] = useState(SAMPLE_ORDERS);
  const [expenses, setExpenses] = useState(SAMPLE_EXPENSES);

  // Modais
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  
  const [currentOrder, setCurrentOrder] = useState({
    clientId: '',
    items: [],
    status: 'Pendente'
  });

  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedQuantity, setSelectedQuantity] = useState('');
  const [semanaOffset, setSemanaOffset] = useState(0); // 0 = semana atual, -1 = semana passada, etc.
  
  const mesAtual = new Date().getMonth(); // 0-11

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);

  const calculateOrderTotal = (items) => {
    return (items || []).reduce((acc, item) => {
      const prod = products.find(p => p.id === item.productId);
      return acc + (prod ? (prod.precoCento / 100) * (item.quantidade || 0) : 0);
    }, 0);
  };

  // Calcular informações da semana selecionada
  const semanaInfo = useMemo(() => {
    const hoje = new Date();
    const diaDaSemana = hoje.getDay();
    const diffParaSegunda = diaDaSemana === 0 ? 6 : diaDaSemana - 1;
    
    // Início da semana atual
    const inicioSemanaAtual = new Date(hoje);
    inicioSemanaAtual.setDate(hoje.getDate() - diffParaSegunda);
    inicioSemanaAtual.setHours(0, 0, 0, 0);
    
    // Aplicar offset
    const inicioSemana = new Date(inicioSemanaAtual);
    inicioSemana.setDate(inicioSemana.getDate() + (semanaOffset * 7));
    
    const fimSemana = new Date(inicioSemana);
    fimSemana.setDate(fimSemana.getDate() + 6);
    
    return {
      inicio: inicioSemana.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      fim: fimSemana.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      inicioDate: inicioSemana,
      fimDate: fimSemana
    };
  }, [semanaOffset]);

  // Resumo Anual
  const resumoAnual = useMemo(() => {
    const mesesNomes = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const anoAtual = new Date().getFullYear();
    
    // Inicializar meses
    const meses = mesesNomes.map((nome, i) => ({
      nome,
      mes: i,
      receita: 0,
      despesa: 0
    }));
    
    // Calcular receitas por mês
    orders.forEach(order => {
      if (order.status === 'Cancelado') return;
      
      // Tentar extrair data do pedido
      let orderDate;
      if (order.data) {
        const parts = order.data.split('/');
        if (parts.length === 3) {
          orderDate = new Date(parts[2], parts[1] - 1, parts[0]);
        }
      }
      if (!orderDate) orderDate = new Date(order.timestamp || Date.now());
      
      if (orderDate.getFullYear() === anoAtual) {
        const total = calculateOrderTotal(order.items);
        if (order.status === 'Pago') {
          meses[orderDate.getMonth()].receita += total;
        }
      }
    });
    
    // Calcular despesas por mês
    expenses.forEach(exp => {
      let expDate;
      if (exp.dataPagamento) {
        const parts = exp.dataPagamento.split('/');
        if (parts.length === 3) {
          expDate = new Date(parts[2], parts[1] - 1, parts[0]);
        }
      }
      if (!expDate) expDate = new Date(exp.timestamp || Date.now());
      
      if (expDate.getFullYear() === anoAtual && exp.pago) {
        meses[expDate.getMonth()].despesa += (exp.valor || 0);
      }
    });
    
    const receitaTotal = meses.reduce((acc, m) => acc + m.receita, 0);
    const despesaTotal = meses.reduce((acc, m) => acc + m.despesa, 0);
    const maxMensal = Math.max(...meses.map(m => m.receita), 100);
    
    return {
      meses,
      receitaTotal,
      despesaTotal,
      totalAnual: receitaTotal - despesaTotal,
      totalVendas: orders.filter(o => o.status !== 'Cancelado').length,
      maxMensal
    };
  }, [orders, expenses, products]);

  // FINANCEIRO DINÂMICO - Baseado na semana selecionada
  const financeiro = useMemo(() => {
    let recebido = 0;
    let pendenteReceber = 0;
    let gastosPagos = 0;
    let gastosPendentes = 0;

    const dias = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const chartData = dias.map(dia => ({ dia, receita: 0, despesa: 0 }));

    // Calcula receitas baseado nos pedidos da semana selecionada
    orders.forEach(order => {
      if (order.status === 'Cancelado') return;
      
      let orderDate;
      if (order.data) {
        const parts = order.data.split('/');
        if (parts.length === 3) {
          orderDate = new Date(parts[2], parts[1] - 1, parts[0]);
        }
      }
      if (!orderDate) orderDate = new Date(order.timestamp || Date.now());
      
      const total = calculateOrderTotal(order.items);
      
      // Verificar se está na semana selecionada
      if (orderDate >= semanaInfo.inicioDate && orderDate <= semanaInfo.fimDate) {
        if (order.status === 'Pago') {
          recebido += total;
          // Adicionar ao dia correto do gráfico
          const diaDaSemana = orderDate.getDay();
          const index = diaDaSemana === 0 ? 6 : diaDaSemana - 1;
          chartData[index].receita += total;
        } else {
          pendenteReceber += total;
        }
      }
    });

    // Calcula despesas da semana selecionada
    expenses.forEach(exp => {
      let expDate;
      if (exp.dataPagamento) {
        const parts = exp.dataPagamento.split('/');
        if (parts.length === 3) {
          expDate = new Date(parts[2], parts[1] - 1, parts[0]);
        }
      }
      if (!expDate) expDate = new Date(exp.timestamp || Date.now());
      
      // Verificar se está na semana selecionada
      if (expDate >= semanaInfo.inicioDate && expDate <= semanaInfo.fimDate) {
        if (exp.pago) {
          gastosPagos += (exp.valor || 0);
          // Adicionar ao dia correto do gráfico
          const diaDaSemana = expDate.getDay();
          const index = diaDaSemana === 0 ? 6 : diaDaSemana - 1;
          chartData[index].despesa += (exp.valor || 0);
        } else {
          gastosPendentes += (exp.valor || 0);
        }
      }
    });

    const maxVal = Math.max(...chartData.map(d => Math.max(d.receita, d.despesa)), 100);
    
    return { 
      recebido, 
      pendenteReceber, 
      gastosPagos, 
      gastosPendentes, 
      saldo: recebido - gastosPagos, 
      chartData, 
      maxVal 
    };
  }, [orders, expenses, products, semanaInfo]);

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const updates = { ...o, status: newStatus };
        if (newStatus === 'Pago') {
          updates.dataPagamentoReal = new Date().toLocaleDateString('pt-BR');
        }
        return updates;
      }
      return o;
    }));
  };

  const updateStock = (productId, delta) => {
    setProducts(prev => prev.map(p => 
      p.id === productId ? { ...p, estoque: Math.max(0, (p.estoque || 0) + delta) } : p
    ));
  };

  const addItemToOrder = () => {
    if (selectedProduct && selectedQuantity && parseInt(selectedQuantity) > 0) {
      setCurrentOrder(prev => ({
        ...prev, 
        items: [...prev.items, { productId: selectedProduct, quantidade: parseInt(selectedQuantity), id: Date.now() }]
      }));
      setSelectedQuantity('');
      setSelectedProduct('');
    }
  };

  const removeItemFromOrder = (itemId) => {
    setCurrentOrder(prev => ({
      ...prev,
      items: prev.items.filter(i => i.id !== itemId)
    }));
  };

  const saveOrder = () => {
    if (!currentOrder.clientId || currentOrder.items.length === 0) return;
    const newOrder = {
      ...currentOrder,
      id: Date.now().toString(),
      data: new Date().toLocaleDateString('pt-BR'),
      timestamp: Date.now()
    };
    setOrders(prev => [newOrder, ...prev]);
    for (const item of currentOrder.items) {
      setProducts(prev => prev.map(p => 
        p.id === item.productId ? { ...p, estoque: Math.max(0, p.estoque - item.quantidade) } : p
      ));
    }
    setCurrentOrder({ clientId: '', items: [], status: 'Pendente' });
    setActiveTab('history');
  };

  // Função para gerar texto do orçamento
  const generateOrcamentoText = () => {
    const client = clients.find(c => c.id === currentOrder.clientId);
    const clientName = client?.nome || 'Cliente';
    const total = calculateOrderTotal(currentOrder.items);
    
    let text = `🥟 *CIA DO SALGADO*\n`;
    text += `━━━━━━━━━━━━━━━━━━\n`;
    text += `📋 *ORÇAMENTO*\n\n`;
    text += `👤 Cliente: ${clientName}\n`;
    text += `📅 Data: ${new Date().toLocaleDateString('pt-BR')}\n\n`;
    text += `*ITENS:*\n`;
    
    currentOrder.items.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        const subtotal = (prod.precoCento / 100) * item.quantidade;
        text += `• ${prod.nome}\n`;
        text += `  ${item.quantidade} un x ${formatCurrency(prod.precoCento / 100)} = ${formatCurrency(subtotal)}\n`;
      }
    });
    
    text += `\n━━━━━━━━━━━━━━━━━━\n`;
    text += `💰 *TOTAL: ${formatCurrency(total)}*\n`;
    text += `━━━━━━━━━━━━━━━━━━\n\n`;
    text += `✅ Orçamento válido por 7 dias\n`;
    text += `📞 Dúvidas? Entre em contato!`;
    
    return text;
  };

  // Enviar via WhatsApp
  const sendWhatsApp = () => {
    const client = clients.find(c => c.id === currentOrder.clientId);
    if (!client || currentOrder.items.length === 0) return;
    
    const text = generateOrcamentoText();
    const phone = client.telefone.replace(/\D/g, '');
    const url = `https://wa.me/55${phone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  // Download PDF (versão simplificada - gera HTML para impressão)
  const downloadPDF = () => {
    if (currentOrder.items.length === 0) return;
    
    const client = clients.find(c => c.id === currentOrder.clientId);
    const clientName = client?.nome || 'Cliente';
    const total = calculateOrderTotal(currentOrder.items);
    
    let itemsHTML = '';
    currentOrder.items.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        const subtotal = (prod.precoCento / 100) * item.quantidade;
        itemsHTML += `
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #eee;">${prod.nome}</td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantidade}</td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(prod.precoCento / 100)}</td>
            <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(subtotal)}</td>
          </tr>
        `;
      }
    });
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Orçamento - Cia do Salgado</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
          .header { text-align: center; margin-bottom: 40px; }
          .logo { font-size: 28px; font-weight: bold; color: #88D1D1; }
          .subtitle { color: #7D6E65; font-size: 14px; margin-top: 5px; }
          .info { margin-bottom: 30px; }
          .info p { margin: 5px 0; }
          table { width: 100%; border-collapse: collapse; }
          th { background: #88D1D1; color: white; padding: 12px; text-align: left; }
          .total { margin-top: 20px; text-align: right; font-size: 20px; font-weight: bold; color: #7D6E65; }
          .footer { margin-top: 40px; text-align: center; color: #999; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">🥟 CIA DO SALGADO</div>
          <div class="subtitle">Orçamento</div>
        </div>
        
        <div class="info">
          <p><strong>Cliente:</strong> ${clientName}</p>
          <p><strong>Data:</strong> ${new Date().toLocaleDateString('pt-BR')}</p>
          <p><strong>Validade:</strong> 7 dias</p>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>Produto</th>
              <th style="text-align: center;">Qtd</th>
              <th style="text-align: right;">Preço/un</th>
              <th style="text-align: right;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>
        
        <div class="total">TOTAL: ${formatCurrency(total)}</div>
        
        <div class="footer">
          <p>Cia do Salgado - Os melhores salgados da região!</p>
          <p>Documento gerado em ${new Date().toLocaleString('pt-BR')}</p>
        </div>
        
        <script>window.print();</script>
      </body>
      </html>
    `;
    
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (win) {
      win.onload = () => {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };
    }
  };

  const Modal = ({ title, isOpen, onClose, children }) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl relative">
          <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24}/>
          </button>
          <h2 className="text-xl font-black mb-6" style={{ color: COLORS.text }}>{title}</h2>
          {children}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex font-sans text-gray-900" style={{ backgroundColor: COLORS.bg }}>
      
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-white p-8 shrink-0 shadow-sm border-r border-gray-100">
        <div className="mb-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full border-4 mb-4 flex items-center justify-center" style={{ borderColor: COLORS.primary }}>
            <span className="text-xl font-black italic" style={{ color: COLORS.primary }}>CS</span>
          </div>
          <h1 className="text-lg font-black tracking-tight" style={{ color: COLORS.text }}>CIA DO SALGADO</h1>
        </div>
        <nav className="space-y-2">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'orders', icon: ShoppingCart, label: 'Vender' },
            { id: 'expenses', icon: CreditCard, label: 'Gastos' },
            { id: 'history', icon: History, label: 'Histórico' },
            { id: 'stock', icon: Package, label: 'Estoque' },
            { id: 'clients', icon: Users, label: 'Clientes' },
          ].map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all ${activeTab === item.id ? 'shadow-lg text-white' : 'text-gray-400 hover:bg-gray-50'}`}
              style={activeTab === item.id ? { backgroundColor: COLORS.primary } : {}}
            >
              <item.icon size={20} /> {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        <header className="p-8 flex items-center justify-between">
          <h2 className="text-2xl font-black tracking-tight uppercase" style={{ color: COLORS.text }}>
            {activeTab === 'dashboard' ? 'Painel de Controlo' : activeTab === 'orders' ? 'Vender' : activeTab === 'expenses' ? 'Gastos' : activeTab === 'history' ? 'Histórico' : activeTab === 'stock' ? 'Estoque' : 'Clientes'}
          </h2>
          <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center font-bold text-[#88D1D1] border border-gray-100">JU</div>
        </header>

        <section className="flex-grow p-8 overflow-y-auto pt-0 pb-24 md:pb-8">
          <div className="max-w-6xl mx-auto">
            
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                
                {/* RESUMO ANUAL */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-[#F4F9F9] text-[#88D1D1]"><Calendar size={24}/></div>
                      <h2 className="text-lg font-black" style={{ color: COLORS.text }}>Resumo Anual 2026</h2>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Total Anual</p>
                      <p className="text-xl font-black text-[#88D1D1]">{formatCurrency(resumoAnual.totalAnual)}</p>
                    </div>
                  </div>
                  
                  {/* Gráfico de barras mensal */}
                  <div className="bg-gray-50 p-4 rounded-2xl">
                    <div className="flex items-end justify-between gap-1 h-32">
                      {resumoAnual.meses.map((m, i) => (
                        <div key={i} className="flex-grow flex flex-col items-center gap-1 group relative">
                          <div 
                            className={`w-full max-w-[30px] rounded-t-sm transition-all duration-500 cursor-pointer hover:opacity-80 ${m.mes === mesAtual ? 'bg-[#88D1D1]' : 'bg-[#88D1D1]/40'}`}
                            style={{ height: `${Math.max(4, (m.receita / (resumoAnual.maxMensal || 1)) * 100)}%` }}
                            title={`${m.nome}: ${formatCurrency(m.receita)}`}
                          />
                          <span className={`text-[9px] font-bold uppercase ${m.mes === mesAtual ? 'text-[#88D1D1]' : 'text-gray-400'}`}>{m.nome}</span>
                          
                          {/* Tooltip */}
                          <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            {m.nome}: {formatCurrency(m.receita)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Cards resumo anual */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                    <div className="p-3 rounded-xl bg-green-50 text-center">
                      <p className="text-[10px] font-bold text-green-600 uppercase">Receita Total</p>
                      <p className="text-lg font-black text-green-600">{formatCurrency(resumoAnual.receitaTotal)}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-red-50 text-center">
                      <p className="text-[10px] font-bold text-red-600 uppercase">Despesa Total</p>
                      <p className="text-lg font-black text-red-600">{formatCurrency(resumoAnual.despesaTotal)}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-blue-50 text-center">
                      <p className="text-[10px] font-bold text-blue-600 uppercase">Vendas</p>
                      <p className="text-lg font-black text-blue-600">{resumoAnual.totalVendas}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-purple-50 text-center">
                      <p className="text-[10px] font-bold text-purple-600 uppercase">Lucro</p>
                      <p className={`text-lg font-black ${resumoAnual.totalAnual >= 0 ? 'text-purple-600' : 'text-red-600'}`}>{formatCurrency(resumoAnual.totalAnual)}</p>
                    </div>
                  </div>
                </div>

                {/* BALANÇO SEMANAL COM NAVEGAÇÃO */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-[#F4F9F9] text-[#88D1D1]"><BarChart2 size={24}/></div>
                      <h2 className="text-lg font-black" style={{ color: COLORS.text }}>Balanço Semanal</h2>
                    </div>
                    
                    {/* Navegação de Semanas */}
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setSemanaOffset(prev => prev - 1)}
                        className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-all text-gray-600"
                      >
                        <ChevronLeft size={18}/>
                      </button>
                      <div className="text-center min-w-[140px]">
                        <p className="text-xs font-black text-gray-700">
                          {semanaOffset === 0 ? 'Semana Atual' : semanaOffset === -1 ? 'Semana Passada' : `${Math.abs(semanaOffset)} sem. atrás`}
                        </p>
                        <p className="text-[10px] text-gray-400">{semanaInfo.inicio} - {semanaInfo.fim}</p>
                      </div>
                      <button 
                        onClick={() => setSemanaOffset(prev => Math.min(0, prev + 1))}
                        disabled={semanaOffset >= 0}
                        className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-all text-gray-600 disabled:opacity-30"
                      >
                        <ChevronRight size={18}/>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-sm bg-[#88D1D1]"></div>
                        <span className="text-xs text-gray-500">Receita</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-sm bg-[#7D6E65]"></div>
                        <span className="text-xs text-gray-500">Despesa</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Saldo da Semana</p>
                      <p className={`text-2xl font-black ${financeiro.saldo >= 0 ? 'text-[#88D1D1]' : 'text-red-400'}`}>
                        {formatCurrency(financeiro.saldo)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-gray-50 p-6 rounded-2xl h-56 flex items-end justify-between gap-1 px-2 relative">
                      {financeiro.chartData.map((d, i) => (
                        <div key={i} className="flex-grow flex items-end justify-center gap-1 group relative h-full">
                          <div className="w-3 bg-[#88D1D1] rounded-t-sm transition-all duration-700" style={{ height: `${Math.max(2, (d.receita / (financeiro.maxVal || 1)) * 100)}%` }} />
                          <div className="w-3 bg-[#7D6E65] rounded-t-sm transition-all duration-700" style={{ height: `${Math.max(2, (d.despesa / (financeiro.maxVal || 1)) * 100)}%` }} />
                          <span className="absolute -bottom-6 text-[8px] font-bold text-gray-400 uppercase">{d.dia}</span>
                          
                          {/* Tooltip */}
                          <div className="absolute -top-20 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            <p className="text-[#88D1D1]">Receita: {formatCurrency(d.receita)}</p>
                            <p className="text-[#ccc]">Despesa: {formatCurrency(d.despesa)}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <div className="p-4 rounded-2xl bg-white border flex justify-between items-center shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="p-1.5 bg-green-50 text-green-500 rounded-lg"><ArrowUpRight size={14}/></div>
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Recebido</span>
                        </div>
                        <span className="font-black text-green-600">{formatCurrency(financeiro.recebido)}</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-white border flex justify-between items-center shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="p-1.5 bg-blue-50 text-blue-500 rounded-lg"><Clock size={14}/></div>
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">A Receber</span>
                        </div>
                        <span className="font-black text-blue-600">{formatCurrency(financeiro.pendenteReceber)}</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-white border flex justify-between items-center shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="p-1.5 bg-red-50 text-red-500 rounded-lg"><ArrowDownRight size={14}/></div>
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Gasto Pago</span>
                        </div>
                        <span className="font-black text-red-600">{formatCurrency(financeiro.gastosPagos)}</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-white border border-dashed flex justify-between items-center border-orange-200 bg-orange-50/10">
                        <div className="flex items-center gap-3">
                          <div className="p-1.5 bg-orange-50 text-orange-500 rounded-lg"><Clock size={14}/></div>
                          <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">Gasto Pendente</span>
                        </div>
                        <span className="font-black text-orange-600">{formatCurrency(financeiro.gastosPendentes)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CONTROLO DE RECEBIMENTOS */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-xl bg-green-50 text-green-500"><ArrowUpRight size={20} /></div>
                    <h2 className="text-lg font-bold" style={{ color: COLORS.text }}>Contas a Receber (Vendas em Aberto)</h2>
                  </div>
                  <div className="space-y-3">
                    {orders.filter(o => o.status !== 'Pago' && o.status !== 'Cancelado').length === 0 ? (
                      <p className="text-center py-10 text-gray-300 italic text-sm bg-gray-50 rounded-2xl">Não há pagamentos pendentes por agora. 🎉</p>
                    ) : (
                      orders.filter(o => o.status !== 'Pago' && o.status !== 'Cancelado').sort((a,b) => b.timestamp - a.timestamp).map(o => (
                        <div key={o.id} className="p-5 bg-white rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm group hover:border-[#88D1D1] transition-all">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-black text-gray-800 text-sm">{clients.find(c => c.id === o.clientId)?.nome || 'Cliente Desconhecido'}</p>
                              <span className={`px-2 py-0.5 rounded-full text-[7px] font-black uppercase ${STATUS_COLORS[o.status]}`}>{o.status}</span>
                            </div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-wider">{o.data} • {formatCurrency(calculateOrderTotal(o.items))}</p>
                          </div>
                          <button 
                            onClick={() => updateOrderStatus(o.id, 'Pago')}
                            className="flex items-center gap-2 px-5 py-2.5 bg-green-500 text-white rounded-xl text-[10px] font-black uppercase shadow-lg shadow-green-100 hover:scale-105 active:scale-95 transition-all"
                          >
                            <Check size={14} /> Marcar Pago
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'expenses' && (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-bold" style={{ color: COLORS.text }}>Controlo de Despesas</h2>
                  <button onClick={() => setIsExpenseModalOpen(true)} className="px-6 py-3 text-white font-bold rounded-2xl shadow-lg flex items-center gap-2" style={{ backgroundColor: COLORS.primary }}>
                    <Plus size={20}/> Novo Gasto
                  </button>
                </div>
                <div className="space-y-4">
                  {expenses.sort((a,b) => b.timestamp - a.timestamp).map(exp => (
                    <div key={exp.id} className="p-5 border rounded-2xl bg-white flex items-center justify-between hover:border-[#88D1D1] transition-all">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${exp.pago ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-400'}`}><TrendingDown size={24}/></div>
                        <div>
                          <p className="font-black text-gray-800 leading-tight">{exp.fornecedor}</p>
                          <p className="text-sm text-gray-500">{exp.insumo}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Vence: {exp.dataPagamento}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <p className="text-lg font-black" style={{ color: COLORS.text }}>{formatCurrency(exp.valor)}</p>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setExpenses(prev => prev.map(e => e.id === exp.id ? {...e, pago: !e.pago} : e))}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase ${exp.pago ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}
                          >
                            {exp.pago ? 'Pago' : 'Pendente'}
                          </button>
                          <button onClick={() => setExpenses(prev => prev.filter(e => e.id !== exp.id))} className="p-2 text-gray-200 hover:text-red-500"><Trash2 size={18}/></button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {expenses.length === 0 && <p className="text-center py-12 text-gray-300 italic">Ainda não registaste nenhum gasto.</p>}
                </div>
              </div>
            )}

            {activeTab === 'clients' && (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-8">
                   <h2 className="text-xl font-bold">Meus Parceiros</h2>
                   <button onClick={() => setIsClientModalOpen(true)} className="px-6 py-3 text-white font-bold rounded-2xl shadow-lg flex items-center gap-2" style={{ backgroundColor: COLORS.primary }}>
                    <Plus size={20}/> Novo Cliente
                   </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {clients.map(c => (
                    <div key={c.id} className="p-6 border rounded-3xl bg-white shadow-sm hover:border-[#88D1D1] transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-[#F4F9F9] flex items-center justify-center font-black text-[#88D1D1] text-xl border">{c.nome ? c.nome[0] : 'C'}</div>
                          <div>
                            <h3 className="font-black text-gray-800 text-lg leading-tight">{c.nome}</h3>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{c.ciclo}</p>
                          </div>
                        </div>
                        <button onClick={() => setClients(prev => prev.filter(cl => cl.id !== c.id))} className="text-gray-300 hover:text-red-400">
                          <Trash2 size={18}/>
                        </button>
                      </div>
                      <div className="space-y-3 mt-4 pt-4 border-t border-gray-50">
                        <div className="flex items-center gap-3 text-sm text-gray-600">
                          <FileText size={16} className="text-[#88D1D1]" />
                          <span className="font-medium">{c.documento || 'Sem Documento'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-600">
                          <Phone size={16} className="text-[#88D1D1]" />
                          <span className="font-medium">{c.telefone || 'Sem Telemóvel'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-600">
                          <MapPin size={16} className="text-[#88D1D1]" />
                          <span className="font-medium leading-tight">{c.endereco || 'Sem Morada'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-8">Histórico de Vendas</h2>
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <p className="text-center py-12 text-gray-300 italic">Nenhuma venda registada ainda.</p>
                  ) : (
                    orders.sort((a,b) => b.timestamp - a.timestamp).map(o => (
                      <div key={o.id} className="p-5 border rounded-2xl flex justify-between items-center bg-white shadow-sm hover:border-[#88D1D1] transition-all">
                        <div>
                          <p className="font-black text-gray-800">{clients.find(c => c.id === o.clientId)?.nome || 'Venda Direta'}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">{o.data}</p>
                          {o.status === 'Pago' && (
                            <span className="text-[9px] font-bold text-green-500 uppercase flex items-center gap-1 mt-1">
                              <CheckCircle size={12}/> Recebido em {o.dataPagamentoReal}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${STATUS_COLORS[o.status]}`}>{o.status}</span>
                          <p className="font-black text-lg" style={{ color: COLORS.primary }}>{formatCurrency(calculateOrderTotal(o.items))}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
            
            {activeTab === 'stock' && (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-8">
                   <h2 className="text-xl font-bold">Stock Disponível</h2>
                   <button 
                     onClick={() => setIsProductModalOpen(true)} 
                     className="px-6 py-3 text-white font-bold rounded-2xl shadow-lg flex items-center gap-2"
                     style={{ backgroundColor: COLORS.primary }}
                   >
                     <Plus size={20}/> Novo Salgado
                   </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {products.map(p => (
                    <div key={p.id} className={`p-6 border rounded-3xl transition-all ${p.estoque < 100 ? 'border-red-200 bg-red-50/50' : 'bg-white hover:border-[#88D1D1]'}`}>
                      <div className="flex justify-between items-start">
                        <p className="font-bold text-gray-700">{p.nome}</p>
                        <button 
                          onClick={() => setProducts(prev => prev.filter(prod => prod.id !== p.id))} 
                          className="text-gray-300 hover:text-red-400"
                        >
                          <Trash2 size={16}/>
                        </button>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{formatCurrency(p.precoCento)} /cento</p>
                      <div className="flex items-center gap-3 mt-4">
                        <input
                          type="number"
                          value={p.estoque || 0}
                          onChange={(e) => {
                            const newValue = parseInt(e.target.value) || 0;
                            setProducts(prev => prev.map(prod => 
                              prod.id === p.id ? { ...prod, estoque: Math.max(0, newValue) } : prod
                            ));
                          }}
                          className={`w-24 p-3 text-xl font-black text-center rounded-xl border-2 outline-none transition-all ${p.estoque < 100 ? 'border-red-300 bg-red-50 text-red-500' : 'border-gray-200 bg-gray-50 text-[#88D1D1] focus:border-[#88D1D1]'}`}
                        />
                        <span className="text-sm font-bold text-gray-400">unidades</span>
                      </div>
                      {p.estoque < 100 && (
                        <p className="text-[10px] text-red-500 font-bold mt-3 uppercase">⚠️ Estoque baixo!</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {activeTab === 'orders' && (
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-8">Lançar Nova Venda</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="block text-[10px] font-black text-gray-500 uppercase ml-1">Cliente</label>
                    <select 
                      className="w-full p-4 bg-white rounded-2xl font-bold border-2 border-gray-300 outline-none focus:border-[#88D1D1] transition-all text-gray-700" 
                      value={currentOrder.clientId} 
                      onChange={(e) => setCurrentOrder({...currentOrder, clientId: e.target.value})}
                    >
                      <option value="">Escolher Cliente...</option>
                      {clients.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                    </select>
                    
                    <div className="flex gap-2">
                      <div className="flex-grow">
                        <label className="block text-[10px] font-black text-gray-500 uppercase ml-1 mb-1">Salgado</label>
                        <select 
                          className="w-full p-4 bg-white rounded-2xl font-bold border-2 border-gray-300 outline-none focus:border-[#88D1D1] transition-all text-gray-700"
                          value={selectedProduct}
                          onChange={(e) => setSelectedProduct(e.target.value)}
                        >
                          <option value="">Selecione...</option>
                          {products.map(p => <option key={p.id} value={p.id}>{p.nome} ({p.estoque} un)</option>)}
                        </select>
                      </div>
                      <div className="w-28">
                        <label className="block text-[10px] font-black text-gray-500 uppercase ml-1 mb-1">Qtd un</label>
                        <input 
                          type="number" 
                          className="w-full p-4 bg-white rounded-2xl font-bold border-2 border-gray-300 outline-none focus:border-[#88D1D1] transition-all text-gray-700" 
                          placeholder="0"
                          value={selectedQuantity}
                          onChange={(e) => setSelectedQuantity(e.target.value)}
                        />
                      </div>
                      <button 
                        onClick={addItemToOrder} 
                        className="mt-5 p-4 rounded-2xl shadow-lg shadow-teal-100 hover:scale-105 active:scale-95 transition-all"
                        style={{ backgroundColor: COLORS.primary, color: 'white' }}
                      >
                        <Plus size={20}/>
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-6 rounded-2xl min-h-[300px] flex flex-col border border-gray-200">
                    <h3 className="text-xs font-black text-gray-500 uppercase mb-4 tracking-widest">Resumo do Pedido</h3>
                    <div className="flex-grow space-y-3 overflow-y-auto">
                      {currentOrder.items.map(i => {
                        const prod = products.find(p => p.id === i.productId);
                        return (
                          <div key={i.id} className="flex justify-between items-center text-sm font-bold p-3 bg-white rounded-xl shadow-sm border border-gray-100">
                            <div>
                              <span className="text-gray-700">{prod?.nome}</span>
                              <p className="text-[10px] text-gray-400">{i.quantidade} un x {formatCurrency((prod?.precoCento || 0) / 100)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[#88D1D1] font-black">{formatCurrency((prod?.precoCento / 100 || 0) * i.quantidade)}</span>
                              <button onClick={() => removeItemFromOrder(i.id)} className="text-gray-300 hover:text-red-400">
                                <X size={16}/>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      {currentOrder.items.length === 0 && <p className="text-center py-10 text-gray-400 italic text-sm">Nenhum item adicionado.</p>}
                    </div>
                    
                    <div className="pt-4 border-t border-gray-200 mt-4">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-sm font-bold text-gray-500">TOTAL</span>
                        <span className="font-black text-2xl text-[#7D6E65]">{formatCurrency(calculateOrderTotal(currentOrder.items))}</span>
                      </div>
                      
                      {/* Botões de Ação */}
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        <button 
                          onClick={sendWhatsApp}
                          disabled={!currentOrder.clientId || currentOrder.items.length === 0}
                          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs uppercase shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:hover:scale-100"
                          style={{ backgroundColor: '#25D366', color: 'white' }}
                        >
                          <MessageCircle size={16}/> WhatsApp
                        </button>
                        <button 
                          onClick={downloadPDF}
                          disabled={currentOrder.items.length === 0}
                          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs uppercase shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:hover:scale-100"
                          style={{ backgroundColor: '#3B82F6', color: 'white' }}
                        >
                          <Download size={16}/> PDF
                        </button>
                      </div>
                      
                      <button 
                        onClick={saveOrder} 
                        className="w-full px-8 py-4 rounded-xl font-black uppercase text-xs shadow-lg disabled:opacity-30 disabled:hover:scale-100 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2" 
                        disabled={!currentOrder.clientId || currentOrder.items.length === 0}
                        style={{ backgroundColor: '#7D6E65', color: 'white' }}
                      >
                        <Send size={16}/> Confirmar Venda
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </section>
      </main>

      {/* MODAL NOVO CLIENTE */}
      <Modal title="Registar Novo Parceiro" isOpen={isClientModalOpen} onClose={() => setIsClientModalOpen(false)}>
        <form onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const newClient = {
            id: Date.now().toString(),
            nome: fd.get('nome'), 
            documento: fd.get('doc') || '', 
            telefone: fd.get('tel')?.replace(/\D/g, '') || '',
            endereco: fd.get('end') || '',
            ciclo: fd.get('ciclo'),
          };
          setClients(prev => [...prev, newClient]);
          setIsClientModalOpen(false);
        }} className="space-y-4">
          <input name="nome" placeholder="Nome Completo / Loja" required className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" />
          <div className="grid grid-cols-2 gap-3">
            <input name="doc" placeholder="CPF / CNPJ" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" />
            <input name="tel" placeholder="WhatsApp (só números)" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" />
          </div>
          <input name="end" placeholder="Endereço Completo de Entrega" className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" />
          <select name="ciclo" required className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all">
            <option value="Semanal">Faturação Semanal</option>
            <option value="Quinzenal">Faturação Quinzenal</option>
            <option value="Mensal">Faturação Mensal</option>
            <option value="Dinheiro">Pagamento Imediato</option>
          </select>
          <button type="submit" className="w-full py-4 text-white font-black uppercase text-xs rounded-2xl shadow-xl shadow-teal-100 mt-4 transition-all hover:scale-[1.02] active:scale-[0.98]" style={{ backgroundColor: COLORS.primary }}>
            Guardar Cliente
          </button>
        </form>
      </Modal>

      {/* Modal Gastos */}
      <Modal title="Registar Despesa" isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)}>
        <form onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const dateVal = fd.get('dtPgto');
          const [y, m, d] = dateVal.split('-');
          const newExpense = {
            id: Date.now().toString(),
            fornecedor: fd.get('fornecedor'), 
            insumo: fd.get('insumo'),
            valor: parseFloat(fd.get('valor')), 
            dataPagamento: `${d}/${m}/${y}`,
            pago: false,
            timestamp: Date.now()
          };
          setExpenses(prev => [newExpense, ...prev]);
          setIsExpenseModalOpen(false);
        }} className="space-y-4">
          <input name="fornecedor" placeholder="Fornecedor / Loja" required className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" />
          <input name="insumo" placeholder="Insumo (Ex: Farinha, Carne, Caixas)" required className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" />
          <div className="grid grid-cols-2 gap-3">
            <input name="valor" type="number" step="0.01" placeholder="Valor (R$)" required className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" />
            <input name="dtPgto" type="date" required className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" defaultValue={new Date().toISOString().split('T')[0]} />
          </div>
          <button type="submit" className="w-full py-4 text-white font-black uppercase text-xs rounded-2xl shadow-xl shadow-teal-100 hover:scale-[1.02] active:scale-[0.98] transition-all" style={{ backgroundColor: COLORS.primary }}>Registar Gasto</button>
        </form>
      </Modal>

      {/* Modal Novo Salgado */}
      <Modal title="Novo Salgado no Menu" isOpen={isProductModalOpen} onClose={() => setIsProductModalOpen(false)}>
        <form onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const newProduct = {
            id: Date.now().toString(),
            nome: fd.get('nome'), 
            precoCento: parseFloat(fd.get('preco')), 
            estoque: parseInt(fd.get('est')), 
            alerta: 100
          };
          setProducts(prev => [...prev, newProduct]);
          setIsProductModalOpen(false);
        }} className="space-y-4">
          <input name="nome" placeholder="Nome do Salgado" required className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" />
          <input name="preco" type="number" step="0.01" placeholder="Preço do Cento (R$)" required className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" />
          <input name="est" type="number" placeholder="Estoque Inicial (unidades)" required className="w-full p-4 bg-gray-50 rounded-2xl border-2 border-gray-100 outline-none font-bold focus:border-[#88D1D1] transition-all" />
          <button type="submit" className="w-full py-4 text-white font-black uppercase text-xs rounded-2xl shadow-xl shadow-teal-100 hover:scale-[1.02] active:scale-[0.98] transition-all" style={{ backgroundColor: COLORS.primary }}>Adicionar Salgado</button>
        </form>
      </Modal>

      {/* Nav Mobile */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white/95 backdrop-blur-xl border-t flex justify-around py-4 z-50">
        <button onClick={() => setActiveTab('dashboard')} className={`flex flex-col items-center gap-1 ${activeTab === 'dashboard' ? 'text-[#88D1D1]' : 'text-gray-300'}`}>
          <LayoutDashboard size={20}/>
          <span className="text-[8px] font-bold uppercase">Home</span>
        </button>
        <button onClick={() => setActiveTab('orders')} className={`flex flex-col items-center gap-1 ${activeTab === 'orders' ? 'text-[#88D1D1]' : 'text-gray-300'}`}>
          <ShoppingCart size={20}/>
          <span className="text-[8px] font-bold uppercase">Vender</span>
        </button>
        <button onClick={() => setActiveTab('stock')} className={`flex flex-col items-center gap-1 ${activeTab === 'stock' ? 'text-[#88D1D1]' : 'text-gray-300'}`}>
          <Package size={20}/>
          <span className="text-[8px] font-bold uppercase">Estoque</span>
        </button>
        <button onClick={() => setActiveTab('history')} className={`flex flex-col items-center gap-1 ${activeTab === 'history' ? 'text-[#88D1D1]' : 'text-gray-300'}`}>
          <History size={20}/>
          <span className="text-[8px] font-bold uppercase">Vendas</span>
        </button>
        <button onClick={() => setActiveTab('clients')} className={`flex flex-col items-center gap-1 ${activeTab === 'clients' ? 'text-[#88D1D1]' : 'text-gray-300'}`}>
          <Users size={20}/>
          <span className="text-[8px] font-bold uppercase">Clientes</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
