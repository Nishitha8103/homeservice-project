-- Create Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    customer_name TEXT,
    customer_phone TEXT,
    worker_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    worker_name TEXT,
    profession TEXT,
    service_date DATE,
    service_time TEXT,
    address TEXT,
    description TEXT,
    status TEXT DEFAULT 'pending',
    payment_id TEXT,
    payment_status TEXT DEFAULT 'unpaid',
    amount NUMERIC,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    customer_name TEXT,
    items JSONB DEFAULT '[]'::jsonb,
    shipping_info JSONB DEFAULT '{}'::jsonb,
    total NUMERIC,
    payment_method TEXT,
    razorpay_payment_id TEXT,
    status TEXT DEFAULT 'Ordered',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable Row Level Security
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Create Policies for Bookings
-- Admins can do everything
CREATE POLICY "Admins have full access to bookings" ON public.bookings
    FOR ALL 
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
    WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Customers can view their own bookings
CREATE POLICY "Customers can view their own bookings" ON public.bookings
    FOR SELECT USING (customer_id = auth.uid());

-- Customers can create their own bookings
CREATE POLICY "Customers can create their own bookings" ON public.bookings
    FOR INSERT WITH CHECK (customer_id = auth.uid());

-- Workers can view bookings assigned to them
CREATE POLICY "Workers can view their assigned bookings" ON public.bookings
    FOR SELECT USING (worker_id = auth.uid());

-- Workers can update bookings assigned to them (accept/reject)
CREATE POLICY "Workers can update their assigned bookings" ON public.bookings
    FOR UPDATE USING (worker_id = auth.uid());

-- Customers can update their own bookings (for payment lifecycle)
CREATE POLICY "Customers can update their own bookings" ON public.bookings
    FOR UPDATE USING (customer_id = auth.uid());

-- Create Policies for Orders
-- Admins can do everything
CREATE POLICY "Admins have full access to orders" ON public.orders
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- Customers can view their own orders
CREATE POLICY "Customers can view their own orders" ON public.orders
    FOR SELECT USING (customer_id = auth.uid());

-- Customers can create their own orders
CREATE POLICY "Customers can create their own orders" ON public.orders
    FOR INSERT WITH CHECK (customer_id = auth.uid());

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
