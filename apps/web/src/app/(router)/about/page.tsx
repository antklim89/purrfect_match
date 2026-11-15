import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
};

export default function Page() {
  return (
    <div className="container my-4 space-y-8">
      <h1 className="text-5xl text-center mb-8">About</h1>
      <p>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Odio dicta vitae amet laboriosam. Aliquam fugiat
        praesentium illum dolor repellendus laborum? Explicabo qui molestias rem nihil? Quidem perspiciatis molestias
        cupiditate, ab praesentium veniam dolore soluta nostrum dignissimos! Inventore minima laborum debitis nobis
        dolorum asperiores id mollitia neque adipisci corporis animi deserunt ipsum fugit, praesentium quasi, quidem
        reiciendis veritatis dignissimos sint sed aliquam. Blanditiis sit ipsa ducimus quidem, non consectetur, sed
        culpa neque modi adipisci, quos eius laboriosam minus sequi dolorum odio eos. Ipsa dicta ipsam, voluptatum
        deserunt sint maiores dolorum fuga aperiam magnam suscipit in vitae a ducimus unde fugit aspernatur, doloremque
        laudantium tempore minus. Hic beatae fugit rerum soluta. Dignissimos sunt eius mollitia sequi vel commodi id
        quidem, harum exercitationem, eligendi facilis quo aperiam voluptatem dolorum omnis nostrum reiciendis ipsum
        fugit a assumenda voluptas! Iste similique omnis natus?
      </p>
      <p>
        Id, praesentium! Voluptatibus ad quae quod officiis tenetur provident, commodi ex consequatur placeat hic
        consequuntur eligendi molestiae vero, laborum officia amet aperiam reiciendis dolor excepturi labore aliquid.
        Praesentium et similique labore itaque consequuntur eligendi amet aperiam saepe atque quam, deserunt, laboriosam
        ab nostrum. Quisquam quidem ad perspiciatis suscipit iste incidunt est repudiandae eaque repellendus, nam libero
        laudantium facere repellat dolorum, illo molestiae architecto a, quod soluta facilis. Numquam dolore,
        perspiciatis modi necessitatibus quo explicabo commodi in ab eligendi quae eaque voluptate aspernatur, quasi
        deserunt illum mollitia ut labore nesciunt voluptas quia dolor, sed impedit possimus! Adipisci nemo esse ex
        accusantium blanditiis aut officiis et placeat dignissimos temporibus aperiam nesciunt cumque illo, odio
        distinctio incidunt nam enim numquam, consequatur impedit quibusdam totam sed tenetur? Delectus porro illo neque
        accusantium saepe sint consectetur iusto voluptate? Blanditiis architecto, maxime eveniet veniam qui excepturi
        consequuntur dolor consectetur ipsa ut recusandae neque aut fuga sequi quasi aliquam voluptatem autem tenetur.
        Cum sint distinctio eum, excepturi minima placeat inventore ea assumenda saepe culpa soluta ipsa veniam
        temporibus neque velit. Deleniti adipisci doloribus, eligendi vitae voluptatibus odio quas cupiditate animi, aut
        vero culpa placeat accusamus dolorum id quidem quae doloremque accusantium. Placeat magnam, quos dolorem, iusto
        nesciunt nulla ea velit ullam assumenda nisi impedit quae nostrum. Aliquid enim veritatis quidem voluptatum
        maxime delectus placeat, rem illo dicta alias est eaque possimus sit necessitatibus excepturi dolor mollitia!
        Doloremque cumque tempore molestias nulla architecto qui, officiis cum esse soluta numquam recusandae.
        Distinctio dolorum atque dolores praesentium molestias! Eveniet odit placeat modi explicabo. Quam nobis modi
        corporis doloremque molestiae! Consequuntur, debitis nesciunt consectetur magni quae dolore architecto minus
        asperiores cum eos, explicabo provident? Iusto, exercitationem. Molestiae libero quod iste obcaecati nesciunt
        culpa est, fugit ut omnis veniam minus, doloribus, quisquam reiciendis illo dicta aspernatur eveniet consectetur
        recusandae possimus! Possimus rem veniam consectetur ducimus laudantium iusto exercitationem, officiis excepturi
        quaerat iure libero optio impedit quisquam at expedita ad suscipit porro recusandae dicta, in sequi? Tempore
        amet, id veniam dignissimos, natus omnis soluta voluptas quaerat veritatis in maxime beatae eos consequuntur!
        Iure repudiandae dolore sequi magni nemo explicabo fuga molestiae. Neque aliquam, dicta perferendis dolorum hic,
        eum doloremque, similique provident quasi consequatur quod voluptas!
      </p>

      <div>
        Lorem ipsum dolor sit amet consectetur, adipisicing elit. Nihil adipisci aperiam molestiae atque est cumque
        incidunt inventore veniam omnis dolorum, vitae reiciendis fuga? Molestias voluptatem saepe dolores eum minima
        inventore, corrupti obcaecati quod accusamus beatae eos minus doloribus atque dolore quidem deserunt veniam!
        Accusamus cumque quia quo libero incidunt molestiae.
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <section key={i} className="p-8">
              <h3 className="text-xl mb-2">Lorem ipsum dolor sit.</h3>
              <p>
                Lorem ipsum dolor sit amet consectetur, adipisicing elit. Voluptatem quo distinctio facere eaque, sed
                repudiandae iste harum corporis praesentium sequi a, magni voluptatibus perspiciatis atque. Molestias ex
                cum similique eaque voluptates nobis, optio culpa impedit incidunt quisquam quam aliquid commodi dolor
                tempora! Itaque optio hic porro perferendis aliquid ducimus esse?
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
